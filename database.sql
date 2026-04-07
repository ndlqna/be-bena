-- Full SQL fix for XAMPP/MySQL(MariaDB) and valid foreign keys
SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS travelvietnam
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE travelvietnam;

-- Recreate tables safely in correct order
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS favorites;
DROP TABLE IF EXISTS trips;
DROP TABLE IF EXISTS destinations;
DROP TABLE IF EXISTS users;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE users (
  id VARCHAR(36) NOT NULL,
  username VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL,
  displayName VARCHAR(255) NOT NULL,
  password VARCHAR(255) NOT NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email),
  KEY idx_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE destinations (
  id VARCHAR(36) NOT NULL,
  name VARCHAR(255) NOT NULL,
  region VARCHAR(100) NOT NULL,
  category LONGTEXT NOT NULL,
  description LONGTEXT NOT NULL,
  rating DECIMAL(3,1) NOT NULL DEFAULT 0.0,
  imageUrl LONGTEXT NULL,
  lat DECIMAL(10,8) NOT NULL,
  lng DECIMAL(11,8) NOT NULL,
  tags LONGTEXT NOT NULL,
  highlights LONGTEXT NOT NULL,
  isUserAdded TINYINT(1) NOT NULL DEFAULT 0,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_destinations_name (name),
  KEY idx_destinations_region (region),
  KEY idx_destinations_isUserAdded (isUserAdded)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE trips (
  id VARCHAR(36) NOT NULL,
  userId VARCHAR(36) NOT NULL,
  name VARCHAR(255) NOT NULL,
  destinationId VARCHAR(36) NULL,
  destinationName VARCHAR(255) NOT NULL,
  days INT NOT NULL,
  budget VARCHAR(20) NOT NULL DEFAULT 'medium',
  startDate DATE NULL,
  endDate DATE NULL,
  notes LONGTEXT NULL,
  itinerary LONGTEXT NULL,
  budgetBreakdown LONGTEXT NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_trips_userId (userId),
  KEY idx_trips_destinationId (destinationId),
  KEY idx_trips_createdAt (createdAt),
  CONSTRAINT fk_trips_user FOREIGN KEY (userId)
    REFERENCES users (id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT fk_trips_destination FOREIGN KEY (destinationId)
    REFERENCES destinations (id)
    ON DELETE SET NULL
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE favorites (
  id VARCHAR(36) NOT NULL,
  userId VARCHAR(36) NOT NULL,
  destinationId VARCHAR(36) NOT NULL,
  addedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_favorites_user_destination (userId, destinationId),
  KEY idx_favorites_userId (userId),
  KEY idx_favorites_destinationId (destinationId),
  CONSTRAINT fk_favorites_user FOREIGN KEY (userId)
    REFERENCES users (id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT fk_favorites_destination FOREIGN KEY (destinationId)
    REFERENCES destinations (id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- After this, run seed.js to import built-in destinations data.
