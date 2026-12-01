
# Projet Cloud & DevOps — Infrastructure AWS avec Terraform et CI/CD

## 1. Présentation du projet

Ce projet consiste à concevoir, provisionner et gérer une infrastructure Cloud sur Amazon Web Services (AWS) à l'aide de Terraform, en appliquant les principes de l'Infrastructure as Code (IaC), de modularité, de sécurité et d'automatisation.

L'infrastructure héberge une application web de gestion des incidents IT, nommée **IncidentHub**, utilisée comme application de démonstration pour valider les ressources Cloud déployées.

L'objectif principal est de mettre en œuvre une architecture AWS composée de plusieurs services interconnectés, de gérer leur configuration à l'aide de Terraform et d'intégrer un pipeline CI/CD avec GitHub Actions pour contrôler la qualité et la sécurité du code.

### Objectifs

- Provisionner une infrastructure AWS avec Terraform.
- Organiser le code Terraform en modules réutilisables.
- Mettre en place une architecture réseau sécurisée.
- Déployer une application conteneurisée avec Docker.
- Assurer la haute disponibilité de la couche applicative grâce à un Auto Scaling Group.
- Utiliser un Application Load Balancer pour distribuer le trafic.
- Héberger la base de données dans des sous-réseaux privés.
- Stocker les fichiers et gérer le versioning avec Amazon S3.
- Mettre en place un pipeline CI/CD avec GitHub Actions.
- Intégrer des contrôles de validation et des outils de sécurité.

---

## 2. Architecture du projet

L'infrastructure est déployée dans la région AWS `us-east-1` (N. Virginia).

Elle repose sur un VPC dédié contenant plusieurs sous-réseaux répartis sur deux zones de disponibilité.

### Architecture réseau

| Ressource | Configuration |
|---|---|
| VPC | `10.20.0.0/16` |
| Sous-réseaux publics | 2 |
| Sous-réseaux applicatifs privés | 2 |
| Sous-réseaux Database privés | 2 |
| Internet Gateway | Accès Internet des ressources publiques |
| NAT Gateway | Accès sortant Internet des ressources applicatives privées |
| Application Load Balancer | Point d'entrée HTTP public |

### Architecture applicative

L'application IncidentHub est composée de deux services conteneurisés :

- **Frontend :** application React servie par Nginx.
- **Backend :** API Node.js utilisant Express.
- **Base de données :** MySQL hébergée sur Amazon RDS.

Les images Docker du frontend et du backend sont hébergées sur Docker Hub.

Les instances EC2 sont déployées dans les sous-réseaux applicatifs privés et gérées par un Auto Scaling Group configuré avec une capacité souhaitée de deux instances.

L'Application Load Balancer reçoit les requêtes HTTP et les distribue vers les instances applicatives enregistrées dans son Target Group.

### Schéma logique

```text
                         Internet
                            |
                     Internet Gateway
                            |
                 Public Subnets (2 AZs)
                            |
                Application Load Balancer
                            |
                    Target Group : HTTP
                            |
             +--------------+--------------+
             |                             |
       EC2 Instance 1                EC2 Instance 2
       Private Subnet                Private Subnet
             |                             |
       Docker Compose                 Docker Compose
       +-----------+                 +-----------+
       | Frontend  |                 | Frontend  |
       | Backend   |                 | Backend   |
       +-----------+                 +-----------+
             |                             |
             +--------------+--------------+
                            |
                     Private RDS MySQL
                     Database Subnets

       Private application subnets
                 |
             NAT Gateway
                 |
              Internet
```

---

## 3. Technologies utilisées

| Technologie | Utilisation |
|---|---|
| AWS | Hébergement de l'infrastructure Cloud |
| Terraform | Infrastructure as Code |
| Git | Gestion du versionnement |
| GitHub | Hébergement du dépôt et du pipeline |
| GitHub Actions | CI/CD et validation automatique |
| Docker | Conteneurisation de l'application |
| Docker Compose | Gestion des services conteneurisés |
| Docker Hub | Hébergement des images Docker |
| React | Développement du frontend |
| Nginx | Serveur web du frontend et proxy vers l'API |
| Node.js | Environnement d'exécution backend |
| Express | Framework backend |
| MySQL | Système de gestion de base de données |
| Amazon EC2 | Hébergement des instances applicatives |
| Amazon VPC | Isolation réseau |
| Amazon ALB | Répartition du trafic |
| Amazon RDS | Base de données managée |
| Amazon S3 | Stockage et backend Terraform |
| Checkov | Analyse de sécurité Terraform |
| TFLint | Analyse statique du code Terraform |
| Trivy | Analyse de sécurité des configurations et images Docker |

---

## 4. Prérequis

### Logiciels nécessaires

Avant d'utiliser le projet, les outils suivants doivent être installés :

- Git
- Terraform (version 1.15.8 ou compatible avec la contrainte du projet)
- AWS CLI
- Docker
- Docker Compose
- Un compte GitHub

### Prérequis AWS

Le projet a été développé et testé dans le cadre d'un environnement AWS Academy Learner Lab.

Les services AWS nécessaires comprennent :

- Amazon VPC
- Amazon EC2
- Amazon EC2 Auto Scaling
- Elastic Load Balancing
- Amazon RDS
- Amazon S3
- Internet Gateway
- NAT Gateway
- Security Groups

Les permissions disponibles dans AWS Academy peuvent être limitées par les politiques du laboratoire. Certaines opérations IAM, notamment la création de rôles, peuvent être refusées par les politiques de contrôle du compte.

---

## 5. Structure du dépôt

```text
terraform-cloud-project/
│
├── bootstrap/
│   └── state-bucket/
│
├── environments/
│   └── dev/
│       ├── main.tf
│       ├── variables.tf
│       ├── outputs.tf
│       ├── providers.tf
│       ├── terraform.tf
│       ├── terraform.tfvars
│       └── backend.tf
│
├── modules/
│   ├── network/
│   ├── security/
│   ├── load-balancer/
│   ├── compute/
│   ├── database/
│   └── storage/
│
├── app/
│   ├── backend/
│   │   └── Dockerfile
│   └── frontend/
│       └── Dockerfile
│
├── .github/
│   └── workflows/
│       └── terraform-ci.yml
│
├── README.md
└── .gitignore
```

*La structure ci-dessus représente l'organisation générale du projet. Les noms exacts des fichiers peuvent varier selon l'état du dépôt.*

---

## 6. Description des modules Terraform

Le projet utilise une architecture modulaire afin de séparer les responsabilités et de faciliter la maintenance.

### 6.1 Module Network

Ce module gère la configuration réseau de l'infrastructure.

Principales ressources :

- VPC.
- Sous-réseaux publics.
- Sous-réseaux privés applicatifs.
- Sous-réseaux privés Database.
- Internet Gateway.
- NAT Gateway.
- Tables de routage.
- Associations entre les sous-réseaux et les tables de routage.

Le réseau est organisé afin de séparer les ressources accessibles depuis Internet des ressources internes.

### 6.2 Module Security

Ce module gère les règles de sécurité réseau à l'aide des Security Groups.

Les règles appliquées suivent le principe du moindre privilège :

- Le Load Balancer autorise les requêtes HTTP entrantes sur le port 80.
- Les instances applicatives acceptent le trafic provenant du Security Group du Load Balancer.
- La base de données accepte les connexions MySQL uniquement depuis le Security Group applicatif.

La création de rôles IAM peut être limitée dans l'environnement AWS Academy utilisé.

### 6.3 Module Load Balancer

Ce module met en place un Application Load Balancer public.

Il comprend :

- Application Load Balancer.
- Listener HTTP.
- Target Group.
- Health Checks.
- Association avec les sous-réseaux publics.

Le Load Balancer constitue le point d'entrée de l'application et distribue les requêtes vers les instances applicatives.

### 6.4 Module Compute

Ce module gère la couche de calcul.

Il comprend :

- Launch Template.
- Configuration des instances EC2.
- User Data.
- Installation de Docker.
- Installation de Docker Compose.
- Téléchargement des images Docker.
- Démarrage des conteneurs.
- Auto Scaling Group.

La capacité souhaitée de l'Auto Scaling Group est de deux instances.

Le User Data permet d'automatiser la préparation des instances et le démarrage de l'application lors de leur lancement.

### 6.5 Module Database

Ce module gère la base de données managée Amazon RDS.

Configuration principale :

- Moteur MySQL.
- Instance RDS.
- DB Subnet Group.
- Sous-réseaux privés.
- Security Group.
- Stockage persistant.
- Chiffrement du stockage.
- Configuration des sauvegardes.

La base de données n'est pas exposée directement à Internet.

### 6.6 Module Storage

Ce module gère le stockage Amazon S3.

Il comprend notamment :

- Création du bucket.
- Versioning.
- Chiffrement.
- Configuration des règles de sécurité et d'accès.

Un bucket distinct est utilisé pour le stockage du state Terraform.

---

## 7. Gestion de l'état Terraform

Le projet utilise un backend distant Amazon S3 pour stocker l'état Terraform.

### Configuration du backend

| Paramètre | Valeur |
|---|---|
| Service | Amazon S3 |
| Région | `us-east-1` |
| Bucket | `cloud5-zeineb-terraform-storage-2026` |
| Key | `cloud5/dev/terraform.tfstate` |
| Chiffrement | Activé |
| Versioning | Activé |
| State locking | Utilisation du mécanisme de verrouillage S3 compatible Terraform |

Le stockage distant permet de conserver l'état Terraform indépendamment de l'environnement de développement local.

Le versioning permet de conserver différentes versions de l'état et de faciliter la récupération en cas d'erreur.

**Le fichier Terraform State peut contenir des informations sensibles. Il ne doit pas être publié dans le dépôt Git.**

---

## 8. Variables et outputs principaux

### Variables principales

| Variable | Description |
|---|---|
| `project_name` | Nom du projet |
| `environment` | Environnement de déploiement |
| `aws_region` | Région AWS |
| `instance_type` | Type des instances EC2 |
| `min_size` | Capacité minimale de l'Auto Scaling Group |
| `max_size` | Capacité maximale |
| `desired_size` | Capacité souhaitée |
| `db_name` | Nom de la base de données |
| `db_username` | Utilisateur de la base de données |
| `db_password` | Mot de passe de la base de données |
| `jwt_secret` | Secret utilisé pour signer les JWT |
| `storage_bucket_name` | Nom du bucket S3 applicatif |
| `enable_nat_gateway` | Activation du NAT Gateway |

Les valeurs de configuration non sensibles sont définies dans les fichiers de variables de l'environnement.

Les secrets doivent être fournis de manière sécurisée et ne doivent pas être intégrés au code source.

### Outputs principaux

Les outputs Terraform permettent de récupérer les informations utiles après le déploiement.

Les outputs principaux comprennent :

- URL DNS de l'Application Load Balancer.
- Nom de l'Auto Scaling Group.
- Endpoint RDS.
- Nom du bucket S3.

Les outputs peuvent être consultés avec :

```bash
terraform output
```

Pour récupérer une valeur spécifique :

```bash
terraform output application_url
```

---

## 9. Authentification AWS

Le projet utilise AWS CLI pour gérer l'authentification auprès du compte AWS.

Dans AWS Academy Learner Lab, les identifiants temporaires sont obtenus depuis l'interface du laboratoire.

Ces identifiants doivent être configurés dans l'environnement local ou dans le profil AWS approprié.

Exemple de vérification :

```bash
aws sts get-caller-identity
```

Cette commande permet de vérifier l'identité AWS utilisée.

Les credentials temporaires ne doivent jamais être ajoutés au dépôt Git, au README ou directement dans les fichiers Terraform.

---

## 10. Utilisation de Terraform

Les commandes suivantes doivent être exécutées depuis le répertoire :

```bash
environments/dev
```

### 10.1 Initialisation

```bash
terraform init
```

Cette commande initialise Terraform, télécharge les providers et configure le backend distant.

### 10.2 Formatage

```bash
terraform fmt -check -recursive
```

Cette commande vérifie le formatage des fichiers Terraform.

Pour corriger automatiquement le formatage :

```bash
terraform fmt -recursive
```

### 10.3 Validation

```bash
terraform validate
```

Cette commande vérifie la cohérence syntaxique et structurelle de la configuration Terraform.

### 10.4 Planification

```bash
terraform plan
```

La commande permet d'afficher les changements prévus avant leur application.

### 10.5 Déploiement

```bash
terraform apply
```

Terraform affiche le plan de déploiement et demande une confirmation avant la création ou la modification des ressources.

Pour appliquer directement le plan :

```bash
terraform apply -auto-approve
```

Cette option doit être utilisée avec prudence.

### 10.6 Destruction

```bash
terraform destroy
```

Cette commande affiche les ressources qui seront supprimées et demande une confirmation.

Pour confirmer automatiquement :

```bash
terraform destroy -auto-approve
```

La destruction permet de supprimer les ressources gérées par l'environnement Terraform afin de limiter les coûts Cloud.

Le backend distant utilisé pour stocker l'état est géré séparément de l'infrastructure applicative.

---

## 11. Pipeline CI/CD

Le projet utilise GitHub Actions pour automatiser les contrôles de qualité et de sécurité.

Le workflow est déclenché lors :

- D'un push sur la branche `main`.
- D'une Pull Request vers `main`.
- D'un lancement manuel depuis GitHub Actions.

### Étapes du pipeline

| Étape | Outil | Objectif |
|---|---|---|
| Checkout | GitHub Actions | Récupération du code source |
| Terraform Setup | HashiCorp Setup Terraform | Installation de Terraform |
| Format Check | Terraform | Vérification du formatage |
| Terraform Init | Terraform | Initialisation |
| Terraform Validate | Terraform | Validation de la configuration |
| Module Initialization | Terraform | Initialisation des modules |
| Module Validation | Terraform | Validation des modules |
| Security Scan | Checkov | Analyse de sécurité Terraform |
| Terraform Lint | TFLint | Analyse statique Terraform |
| Infrastructure Scan | Trivy | Analyse des configurations IaC |
| Docker Build | Docker Buildx | Construction des images |
| Image Scan | Trivy | Analyse des vulnérabilités des images |

### Fonctionnement

Le pipeline vérifie le code Terraform, effectue des analyses de sécurité et construit les images Docker du frontend et du backend.

Les images sont construites pour les besoins de validation du pipeline et ne sont pas automatiquement publiées sur Docker Hub dans la version actuelle du workflow.

Certaines analyses de sécurité sont configurées en mode non bloquant afin de permettre l'affichage des résultats sans interrompre systématiquement l'exécution.

Le pipeline actuel ne réalise pas automatiquement `terraform apply` ni `terraform destroy`.

---

## 12. Sécurité

Plusieurs mesures de sécurité sont mises en place :

- Architecture réseau séparant les sous-réseaux publics et privés.
- Base de données placée dans des sous-réseaux privés.
- Security Groups limitant les communications.
- Accès à la base de données limité à la couche applicative.
- Chiffrement du stockage RDS.
- Versioning et chiffrement du stockage S3.
- Utilisation d'analyses de sécurité Terraform.
- Analyse des images Docker avec Trivy.
- Gestion des secrets en dehors du code source.

L'environnement AWS Academy impose certaines restrictions de permissions. Certaines fonctionnalités IAM peuvent être indisponibles.

---

## 13. Coûts et limites connus

### Services susceptibles de générer des coûts

| Service | Source potentielle de coûts |
|---|---|
| EC2 | Instances applicatives |
| EBS | Volumes de stockage |
| Application Load Balancer | Fonctionnement et trafic |
| NAT Gateway | Heure de fonctionnement et trafic traité |
| RDS | Instance, stockage et sauvegardes |
| S3 | Stockage, requêtes et versions |
| Data Transfer | Trafic sortant |

Le NAT Gateway, RDS et les instances EC2 constituent des ressources particulièrement importantes à surveiller dans un environnement de démonstration.

Les ressources doivent être détruites lorsqu'elles ne sont plus nécessaires.

### Limites de l'environnement

- AWS Academy impose des restrictions de permissions.
- Certaines ressources IAM peuvent ne pas être créées.
- La capacité EC2 disponible peut dépendre du laboratoire.
- L'infrastructure est conçue pour un environnement de démonstration et non pour une production réelle.
- Les secrets injectés dans certaines configurations de déploiement doivent être améliorés avant une utilisation en production.
- Le pipeline actuel valide et construit les images mais n'automatise pas encore le déploiement applicatif complet.

---

## 14. Procédure de dépannage

### Erreur d'authentification AWS

Vérifier les credentials et la session Learner Lab :

```bash
aws sts get-caller-identity
```

Si la session AWS Academy est expirée, renouveler les credentials depuis l'interface du laboratoire.

### Erreur Terraform Init

```bash
terraform init
```

Vérifier :

- L'accès au bucket S3.
- La région AWS.
- Les credentials AWS.
- La configuration du backend.

### Erreur Terraform Validate

```bash
terraform validate
```

Vérifier les variables, les références entre modules, les providers et la syntaxe Terraform.

### Erreur Terraform Plan

```bash
terraform plan
```

Vérifier :

- Les variables obligatoires.
- Les permissions AWS.
- Les ressources existantes.
- Les contraintes de l'AWS Academy.

### Application inaccessible

Vérifier :

- L'état du Load Balancer.
- L'état du Target Group.
- Le statut des instances EC2.
- Les Security Groups.
- Les conteneurs Docker.
- Les logs de démarrage des instances.

### Target Group Unhealthy

Vérifier :

- Le port de l'application.
- La configuration du Health Check.
- Le Security Group des instances.
- Le démarrage des conteneurs.
- La configuration Nginx.

### Pipeline GitHub Actions en échec

Consulter les logs du job concerné dans l'onglet Actions du dépôt GitHub.

Identifier l'étape qui a échoué et vérifier la configuration correspondante avant de modifier l'infrastructure.

---

## 15. Tests et validation

Les tests prévus dans le cadre du projet comprennent :

| Test | Procédure | Résultat attendu |
|---|---|---|
| Format | `terraform fmt -check -recursive` | Aucune différence |
| Validation | `terraform validate` | Validation réussie |
| Plan | `terraform plan` | Plan sans erreur |
| Accès Web | Ouvrir l'URL de l'ALB | Application accessible |
| Répartition | Actualiser plusieurs fois | Réponses provenant de plusieurs instances |
| Panne | Arrêter une instance | Service maintenu |
| Auto Scaling | Modifier temporairement la capacité | Capacité adaptée |
| Sécurité DB | Tester l'accès depuis Internet | Accès refusé |
| Destruction | `terraform destroy` | Ressources supprimées |

Les résultats des tests doivent être documentés à partir des exécutions réellement effectuées.

---

## 16. Livrables

Les livrables du projet comprennent :

- Dépôt Git contenant le code Terraform.
- Modules Terraform.
- Configuration de l'environnement de développement.
- Application de démonstration.
- Fichiers Docker.
- Workflow GitHub Actions.
- README principal.
- Schéma d'architecture.
- Captures d'écran AWS.
- Résultats des tests.
- Rapport synthétique.
- Présentation de soutenance.

---

## 17. Conclusion

Ce projet permet de mettre en pratique les concepts d'Infrastructure as Code, de Cloud Computing, de conteneurisation, de sécurité et de CI/CD.

L'utilisation de Terraform permet de structurer et de reproduire l'infrastructure Cloud, tandis que les services AWS assurent l'hébergement, la connectivité, la disponibilité et le stockage.

L'intégration de GitHub Actions, Checkov, TFLint et Trivy apporte une première automatisation des contrôles de qualité et de sécurité.

Ce projet constitue une base de démonstration des pratiques DevOps appliquées à une infrastructure Cloud modulaire.
