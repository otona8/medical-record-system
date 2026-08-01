CREATE DATABASE IF NOT EXISTS medical_records
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE medical_records;

DROP TABLE IF EXISTS medical_record;
DROP TABLE IF EXISTS patient;
DROP TABLE IF EXISTS user;

CREATE TABLE user (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  username    VARCHAR(50)  NOT NULL UNIQUE,
  password    VARCHAR(255) NOT NULL,
  role        ENUM('admin','doctor') NOT NULL DEFAULT 'doctor',
  create_time DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE patient (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  medical_id   VARCHAR(50)  NOT NULL UNIQUE,
  name         VARCHAR(50)  NOT NULL,
  gender       ENUM('男','女') NOT NULL,
  age          INT          NOT NULL,
  phone        VARCHAR(20),
  id_card      VARCHAR(18),
  allergy      TEXT,
  past_illness TEXT,
  create_time  DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE medical_record (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  patient_id      INT NOT NULL,
  dept            VARCHAR(50),
  doctor_name     VARCHAR(50),
  visit_date      DATE,
  main_complaint  TEXT,
  present_illness TEXT,
  physical_exam   TEXT,
  diagnosis       TEXT,
  treatment       TEXT,
  check_result    TEXT,
  remark          TEXT,
  create_time     DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES patient(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO user (username, password, role) VALUES ('admin', '123456', 'admin');
INSERT INTO user (username, password, role) VALUES ('doctor', '123456', 'doctor');
