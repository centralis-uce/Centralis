# Centralis — AWS Academy Infrastructure (CENT-154 / CENT-155 / CENT-156)

- **Region:** `us-east-1` (N. Virginia)
- **IAM Role:** `LabRole` / `LabInstanceProfile`
- **Security Group:** `centralis-ec2-sg` (ports `22`, `80`, `8080`)
- **QA Environment (`test` branch):**
  - EC2 Full Stack (`t3.small`): `centralis-ec2-qa` (`i-0125669b67ad21c7a`), Elastic IP `184.194.126.246`
  - API Gateway (HTTPS): `https://eb3nns9gvk.execute-api.us-east-1.amazonaws.com`
- **Production Environment (`main` branch):**
  - EC2 Full Stack (`t3.small`): `centralis-ec2-prod` (`i-08cc5815e8a382c8d`), Elastic IP `3.236.1.254`
  - API Gateway (HTTPS): `https://8r6gr6ygl6.execute-api.us-east-1.amazonaws.com`
