# Live SSH Deployment Runbook — QA & Production (CENT-156)

## 1. QA Environment (`test` branch)
Connect via SSH to `centralis-ec2-qa` (`i-0125669b67ad21c7a` — Elastic IP `184.194.126.246`):

~~~bash
ssh -i ~/.ssh/labsuser.pem ubuntu@184.194.126.246

export DOCKERHUB_USERNAME=bryanflores001
export IMAGE_TAG=qa

docker compose pull
docker compose up -d --force-recreate postgres chromadb api web
docker ps
curl -s http://localhost:8080/actuator/health
~~~

## 2. Production Environment (`main` branch)
Connect via SSH to `centralis-ec2-prod` (`i-08cc5815e8a382c8d` — Elastic IP `3.236.1.254`):

~~~bash
ssh -i ~/.ssh/labsuser.pem ubuntu@3.236.1.254

export DOCKERHUB_USERNAME=bryanflores001
export IMAGE_TAG=prod

docker compose pull
docker compose up -d --force-recreate postgres chromadb api web
docker ps
curl -s http://localhost:8080/actuator/health
~~~
