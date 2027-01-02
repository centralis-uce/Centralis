# Centralis - AWS Academy Infrastructure (CENT-154 / CENT-155 / CENT-156)

- **Region:** `us-east-1` (N. Virginia)
- **IAM Role:** `LabRole` / `LabInstanceProfile`
- **Security Group:** `centralis-ec2-sg` (ports `22`, `80`, `8080`)
- **QA Environment (`test` branch):**
  - Domain (HTTPS via Cloudflare): `https://grupo8qa.programacionwebuce.net`
  - EC2 Full Stack (`t3.small`): `centralis-ec2-qa` (`i-0125669b67ad21c7a`), Elastic IP `184.194.126.246`
  - ALB (API): `http://centralis-alb-qa-84135005.us-east-1.elb.amazonaws.com:8080`
  - API Gateway (HTTPS): `https://m9x3dijch2.execute-api.us-east-1.amazonaws.com`
- **Production Environment (`main` branch):**
  - Domain (HTTPS via Cloudflare): `https://grupo8prod.programacionwebuce.net`
  - EC2 Full Stack (`t3.small`): `centralis-ec2-prod` (`i-08cc5815e8a382c8d`), Elastic IP `3.236.1.254`
  - ALB (API): `http://centralis-alb-prod-250721904.us-east-1.elb.amazonaws.com:8080`
  - API Gateway (HTTPS): `https://gej4gfzz5i.execute-api.us-east-1.amazonaws.com`
