Entities:

User
- id
- name
- email (unique)
- phone
- password
- role: CLIENT | DEVELOPER | ADMIN
- createdAt

DeveloperProfile
- userId → User
- skills
- experience
- githubId
- portfolioLink
- bio

ClientProfile
- userId → User
- companyName
- location
- website

Task
- clientId → User
- developerId → User (nullable)
- title
- description
- budget
- duration
- techSkills
- status: OPEN | PAYMENT_HELD | IN_PROGRESS | SUBMITTED | COMPLETED | DISPUTED | CANCELLED
- createdAt

Proposal
- taskId → Task
- developerId → User
- bidAmount
- deliveryTime
- message
- status: PENDING | ACCEPTED | REJECTED
- createdAt

Project (Marketplace)
- ownerId → User (DEVELOPER)
- title
- description
- techStack
- githubLink
- demoLink
- images
- price
- category
- status: ACTIVE | DISABLED
- createdAt

ProjectPurchase
- projectId → Project
- buyerId → User
- amount
- commission (10%)
- netAmount
- purchaseDate

Wallet
- userId → User
- balance

Transaction
- fromUserId
- toUserId
- amount
- type: ESCROW_HOLD | ESCROW_RELEASE | MARKETPLACE_SALE | MARKETPLACE_PAYOUT | COMMISSION | REFUND
- referenceType: TASK | PROJECT
- referenceId
- status: PENDING | COMPLETED
- createdAt

PlatformCommission
- sourceType: TASK | PROJECT
- sourceId
- amount
- createdAt

Review
- taskId
- clientId
- developerId
- rating
- comment
- createdAt

