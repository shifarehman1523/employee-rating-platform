-- MySQL dump 10.13  Distrib 8.0.31, for Win64 (x86_64)
--
-- Host: localhost    Database: employe_rating_db
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `companies`
--

DROP TABLE IF EXISTS `companies`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `companies` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `email` varchar(255) NOT NULL,
  `industry` varchar(255) DEFAULT NULL,
  `name` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKqjgsqh1oq7xhof2tdte9l7e2b` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `companies`
--

LOCK TABLES `companies` WRITE;
/*!40000 ALTER TABLE `companies` DISABLE KEYS */;
INSERT INTO `companies` VALUES (1,'inteltechdevelopers@gmail.com',NULL,'IntelTech developers','PENDING'),(2,'ijttechdevelopers@gmail.com',NULL,'IJTTech Developers','PENDING'),(3,'itcompany@gmail.com',NULL,'IT Company','PENDING'),(4,'evaltech@gmail.com',NULL,'EvalTech Company','PENDING');
/*!40000 ALTER TABLE `companies` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `employee`
--

DROP TABLE IF EXISTS `employee`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `employee` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `department` varchar(255) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `name` varchar(255) DEFAULT NULL,
  `rating` double NOT NULL,
  `company_id` bigint DEFAULT NULL,
  `about_me` varchar(255) DEFAULT NULL,
  `contact` varchar(255) DEFAULT NULL,
  `education` varchar(255) DEFAULT NULL,
  `job_role` varchar(255) DEFAULT NULL,
  `skills` varchar(255) DEFAULT NULL,
  `state` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FK18unkc07agjyg32xcdnbd0mc2` (`company_id`),
  CONSTRAINT `FK18unkc07agjyg32xcdnbd0mc2` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `employee`
--

LOCK TABLES `employee` WRITE;
/*!40000 ALTER TABLE `employee` DISABLE KEYS */;
INSERT INTO `employee` VALUES (6,'CS','niyasharma@gmail.com','Niya Sharma',0,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(7,'Finance','tianaahuja@gmail.com','Tiana Ahuja',0,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(9,'IT','diyayadav@gmail.com','diya yadav',0,1,NULL,NULL,NULL,NULL,NULL,NULL),(10,'Finance','aaliya@gmail.com','Aaliya',0,1,NULL,NULL,NULL,NULL,NULL,NULL),(11,'Computer Science','sarashaikh@gmail.com','Sara Shaikh',0,2,NULL,NULL,NULL,NULL,NULL,NULL),(12,'Computer Science','aminasayed@gmail.com','Amina Sayed',0,2,NULL,NULL,NULL,NULL,NULL,NULL),(13,'Finance','zara@gmail.com','Zara',0,4,'I am Hardworking employee in finance department','998765435','BSC.CS','finance handler','Finanace Experience','Maharashtra');
/*!40000 ALTER TABLE `employee` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `jobs`
--

DROP TABLE IF EXISTS `jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `jobs` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `company_id` bigint DEFAULT NULL,
  `description` varchar(255) DEFAULT NULL,
  `min_rating` double NOT NULL,
  `status` varchar(255) DEFAULT NULL,
  `title` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jobs`
--

LOCK TABLES `jobs` WRITE;
/*!40000 ALTER TABLE `jobs` DISABLE KEYS */;
INSERT INTO `jobs` VALUES (1,1,'Analaysing data through excel sheets',4.2,'OPEN','Data Analytics'),(2,1,'website developing',4,'OPEN','WEB developer'),(3,4,'Good Developing skills',4.5,'OPEN','Software Developer'),(4,4,'GOOD development skills',4,'OPEN','Web Developer');
/*!40000 ALTER TABLE `jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ratings`
--

DROP TABLE IF EXISTS `ratings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ratings` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `comment` varchar(255) DEFAULT NULL,
  `employee_id` bigint DEFAULT NULL,
  `rating` double NOT NULL,
  `reviewer_email` varchar(255) DEFAULT NULL,
  `reviewer_role` varchar(255) DEFAULT NULL,
  `reviewer_name` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ratings`
--

LOCK TABLES `ratings` WRITE;
/*!40000 ALTER TABLE `ratings` DISABLE KEYS */;
INSERT INTO `ratings` VALUES (8,'excellent',6,4.5,'anayagaur@gmail.com','Manager','Anaya Gaur'),(9,'Excellent Performance',9,5,'anayagaur@gmail.com','Manager','Anaya Gaur'),(11,'needs improvement',7,3,'nehashetty@gmail.com','Manager','Neha Shetty'),(13,'Excellent In all',10,4.5,'anayagaur@gmail.com','Manager','Anaya Gaur'),(15,'Excellent',9,4.5,'aditikaur@gmail.com','HR Manager','Aditi Kaur'),(17,'good',13,4,'saif@gmail.com','Manager','Saif'),(20,'Excellent',13,5,'aneeza@gmail.com','HR','Aneeza');
/*!40000 ALTER TABLE `ratings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `requests`
--

DROP TABLE IF EXISTS `requests`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `requests` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `company_id` bigint DEFAULT NULL,
  `employee_id` bigint DEFAULT NULL,
  `initiated_by` varchar(255) DEFAULT NULL,
  `job_id` bigint DEFAULT NULL,
  `message` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `applied_at` datetime(6) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `requests`
--

LOCK TABLES `requests` WRITE;
/*!40000 ALTER TABLE `requests` DISABLE KEYS */;
INSERT INTO `requests` VALUES (1,1,9,'HR',NULL,'','ACCEPTED',NULL),(2,1,9,'HR',NULL,'','PENDING',NULL),(3,1,10,'EMPLOYEE',2,'Application submitted by employee.','ACCEPTED',NULL),(4,1,10,'EMPLOYEE',1,'Application submitted by employee.','REJECTED',NULL),(5,1,13,'EMPLOYEE',2,'Application submitted by employee.','PENDING','2026-09-18 06:55:18.265482'),(6,1,13,'EMPLOYEE',1,'Application submitted by employee.','PENDING','2026-09-18 06:55:36.147428'),(7,4,13,'EMPLOYEE',3,'Application submitted by employee.','ACCEPTED','2026-09-18 21:23:18.884961'),(8,4,10,'EMPLOYEE',3,'Application submitted by employee.','REJECTED','2026-09-18 21:28:18.733105'),(9,4,13,'EMPLOYEE',4,'Application submitted by employee.','ACCEPTED','2026-09-19 03:41:50.761264'),(10,4,10,'EMPLOYEE',4,'Application submitted by employee.','ACCEPTED','2026-09-19 03:44:15.200344');
/*!40000 ALTER TABLE `requests` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `email` varchar(255) NOT NULL,
  `name` varchar(255) DEFAULT NULL,
  `password` varchar(255) DEFAULT NULL,
  `role` varchar(255) DEFAULT NULL,
  `department` varchar(255) DEFAULT NULL,
  `company_id` bigint DEFAULT NULL,
  `about_me` varchar(1000) DEFAULT NULL,
  `contact` varchar(255) DEFAULT NULL,
  `education` varchar(255) DEFAULT NULL,
  `job_role` varchar(255) DEFAULT NULL,
  `skills` varchar(255) DEFAULT NULL,
  `state` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK6dotkott2kjsp8vw4d0m25fb7` (`email`),
  KEY `FKin8gn4o1hpiwe6qe4ey7ykwq7` (`company_id`),
  CONSTRAINT `FKin8gn4o1hpiwe6qe4ey7ykwq7` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'riya@gmail.com','riya mehta','123456','EMPLOYEE',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(2,'shreyagupta@gmail.com','Shreya Gupta','$2a$10$kdjLFcPPxE8uUTObGNOs9eqpVRzDA18BtZHb8ZryHQfSTDNOFrBWC','EMPLOYEE',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(4,'riyayadav@gmail.com','Riya Yadav','$2a$10$rbcvOVCAzfgvpa6a47zPNuJFlUyuVDm8oM5IFMLlMtpEsrS2c5GIe','EMPLOYEE',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(5,'niyasharma@gmail.com','Niya Sharma','$2a$10$BoH.J/5Pr7TdcqSHxldgS.j5X/qplSqYDwU3SVcIubOukAyMNYBgm','EMPLOYEE',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(6,'nehashetty@gmail.com','Neha Shetty','$2a$10$c6GU0uqgmPm.tAGaixBb3.YCbZuavgVohHguFm2afFK.8EKizz9eW','HR',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(8,'tianaahuja@gmail.com','Tiana Ahuja','$2a$10$BaPcKc7RSNSTp54Upsk9dO1AMxjTx1Ziwhgn6SK1J1/I.yJboCtzG','EMPLOYEE',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(9,'rahulverma@gmail.com','Rahul Verma','$2a$10$CC79ZrWx7CA9xiCqlvnR/.ly6DD/im/CMEaBbTGmBBeMPX3Bkd/rW','HR',NULL,1,NULL,NULL,NULL,NULL,NULL,NULL),(10,'diyayadav@gmail.com','diya yadav','$2a$10$OnRn.B2S.gOMN5ePe8.l4.cHE4ile2pjQSGLJl0FK.A0.EXfE.Qy6','EMPLOYEE','IT',1,NULL,NULL,NULL,NULL,NULL,NULL),(11,'anayagaur@gmail.com','Anaya Gaur','$2a$10$.96MfmQ1sI68ZbT47c2avO..6h7oyznulBB8HxTEIlpqdtHLZeQ/O','MANAGER','Finance',1,NULL,NULL,NULL,NULL,NULL,NULL),(12,'aaliya@gmail.com','Aaliya','$2a$10$q2JYhiM/Ur2VYXCEdStNceKzi22mUH2O.SsNJapNQNsrFyEvxiAwS','EMPLOYEE','Finance',1,'','9988098979','BSC.CS','finance handler','Tally','Maharashtra'),(13,'aditikaur@gmail.com','Aditi Kaur','$2a$10$C3qijq4ib/MrYZx7Eucnj.WYWoLSb.cD3xJgrXbhuen8IF6UR8SF6','HR',NULL,1,NULL,NULL,NULL,NULL,NULL,NULL),(14,'sarashaikh@gmail.com','Sara Shaikh','$2a$10$YvzCujQ/YX0eyHiqvguY2uRTFY/eGdj67Yaen5rkeG8dq2sG.7qze','EMPLOYEE','Computer Science',2,'','9988098979','BSC.CS','web developer','java html','Maharashtra'),(15,'sameershaikh@gmail.com','Sameer Shaikh','$2a$10$9Yqu52kCGGk9VSfyvSENC.406Njr/VFMOfOMmB71bjWej0Nk1fuIm','MANAGER','Sales',2,NULL,NULL,NULL,NULL,NULL,NULL),(16,'aminasayed@gmail.com','Amina Sayed','$2a$10$WT79dpdmxXNvol/YEkwNRuAJf0IPIOfFRbvOejn3xKMbvWjYN5weu','EMPLOYEE','Computer Science',2,NULL,NULL,NULL,NULL,NULL,NULL),(17,'reenayadav@gmail.com','Reena Yadav','$2a$10$XCsQF6FzlzicMXuVmN7qduDZJfwLqY9GWADsbSE8YhrdT2QmQoi0m','HR',NULL,3,NULL,NULL,NULL,NULL,NULL,NULL),(18,'aneeza@gmail.com','Aneeza','$2a$10$Hr2OhWQRmmGX5yYwKV9oA.SOuJzoHntJFbrVEbEGfWeQxj/LVsPl.','HR',NULL,4,NULL,NULL,NULL,NULL,NULL,NULL),(19,'zara@gmail.com','Zara','$2a$10$9VJNYA0kRSMHz4.MXjttV.dk1w71jX9AeNqlFqpZLf5kiYFmqJnh6','EMPLOYEE','Finance',4,'I am Hardworking employee in finance department','998765435','BSC.CS','finance handler','Finanace Experience','Maharashtra'),(20,'saif@gmail.com','Saif','$2a$10$thnqhJKIYy78IHgSCRtSXuZaYyBRdrTjnSL/./0RgKhXxfL4pJOR2','MANAGER','Finance',4,NULL,NULL,NULL,NULL,NULL,NULL);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-09-19 16:30:14
