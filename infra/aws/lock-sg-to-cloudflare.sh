#!/usr/bin/env bash
# CENT-142: allow HTTP/HTTPS to a Security Group only from Cloudflare IP ranges.
# Usage:  SG_ID=sg-xxxx ./lock-sg-to-cloudflare.sh            (dry run: prints the plan)
#         SG_ID=sg-xxxx ./lock-sg-to-cloudflare.sh --apply    (changes the Security Group)
# Optional: ALLOW_PORTS="80 443"  CLOSE_PORTS="80 443"  AWS_REGION=us-east-1
# SSH (22) is never touched. Run it with the credentials of the AWS account that owns the group.
set -euo pipefail

: "${SG_ID:?Set SG_ID to the Security Group id of the load balancer}"
ALLOW_PORTS="${ALLOW_PORTS:-80 443}"
CLOSE_PORTS="${CLOSE_PORTS:-$ALLOW_PORTS}"
export AWS_DEFAULT_REGION="${AWS_REGION:-us-east-1}"
APPLY=false
[ "${1:-}" = "--apply" ] && APPLY=true

run() {
  if $APPLY; then "$@"; else echo "[dry-run] $*" >&2; fi
}

# Finds (or creates) a managed prefix list with the Cloudflare ranges and prints its id.
prefix_list() {
  local name="$1" family="$2" ranges="$3" id cidr entries=()
  id=$(aws ec2 describe-managed-prefix-lists --filters "Name=prefix-list-name,Values=$name" \
    --query 'PrefixLists[0].PrefixListId' --output text)
  if [ "$id" != "None" ]; then echo "$id"; return; fi
  for cidr in $ranges; do entries+=("Cidr=$cidr,Description=Cloudflare"); done
  if $APPLY; then
    aws ec2 create-managed-prefix-list --prefix-list-name "$name" --address-family "$family" \
      --max-entries 40 --entries "${entries[@]}" --query 'PrefixList.PrefixListId' --output text
  else
    echo "pl-dryrun-$family"
  fi
}

echo "Downloading the current Cloudflare ranges..." >&2
V4=$(curl -fsS https://www.cloudflare.com/ips-v4)
V6=$(curl -fsS https://www.cloudflare.com/ips-v6)
PL4=$(prefix_list cloudflare-ipv4 IPv4 "$V4")
PL6=$(prefix_list cloudflare-ipv6 IPv6 "$V6")
echo "Prefix lists: $PL4 $PL6" >&2

# 1) Allow Cloudflare first, so there is no downtime.
for port in $ALLOW_PORTS; do
  run aws ec2 authorize-security-group-ingress --group-id "$SG_ID" --ip-permissions \
    "IpProtocol=tcp,FromPort=$port,ToPort=$port,PrefixListIds=[{PrefixListId=$PL4,Description=Cloudflare IPv4},{PrefixListId=$PL6,Description=Cloudflare IPv6}]" \
    || echo "Rule for port $port already exists" >&2
done

# 2) Remove the rules that are open to the whole internet.
for port in $CLOSE_PORTS; do
  run aws ec2 revoke-security-group-ingress --group-id "$SG_ID" \
    --protocol tcp --port "$port" --cidr 0.0.0.0/0 || echo "No open IPv4 rule on $port" >&2
  run aws ec2 revoke-security-group-ingress --group-id "$SG_ID" --ip-permissions \
    "IpProtocol=tcp,FromPort=$port,ToPort=$port,Ipv6Ranges=[{CidrIpv6=::/0}]" \
    || echo "No open IPv6 rule on $port" >&2
done

echo "Inbound rules now:" >&2
aws ec2 describe-security-groups --group-ids "$SG_ID" --output json --query \
  'SecurityGroups[0].IpPermissions[].{Proto:IpProtocol,From:FromPort,To:ToPort,Cidr:IpRanges[].CidrIp,Lists:PrefixListIds[].PrefixListId,Groups:UserIdGroupPairs[].GroupId}'
