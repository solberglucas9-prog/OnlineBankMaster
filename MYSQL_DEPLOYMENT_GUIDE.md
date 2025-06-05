# Capital Bankers - MySQL cPanel Deployment Guide

## Overview
This guide helps you deploy the Capital Bankers banking platform to a cPanel hosting environment that uses MySQL databases.

## Pre-Deployment Checklist

### 1. Database Conversion Status
✅ **Completed:**
- ✅ Database schema converted from PostgreSQL to MySQL
- ✅ ORM configuration updated to use mysql2 driver
- ✅ All table definitions converted to MySQL syntax
- ✅ Database connection pool configured for MySQL

### 2. Required cPanel Features
Your hosting provider must support:
- Node.js applications (version 18+ recommended)
- MySQL databases (version 8.0+ recommended)
- File manager access
- Environment variables configuration
- SSL/TLS certificates

## Database Setup

### Step 1: Create MySQL Database in cPanel
1. Login to your cPanel
2. Navigate to "MySQL Databases"
3. Create a new database: `capitalbankers_db`
4. Create a database user with full privileges
5. Note your database connection details:
   - Database Host (usually localhost)
   - Database Name
   - Username
   - Password
   - Port (usually 3306)

### Step 2: Configure Database URL
Create your DATABASE_URL in this format:
```
mysql://username:password@localhost:3306/capitalbankers_db
```

Example:
```
mysql://cpuser_bank:mypassword123@localhost:3306/cpuser_capitalbankers
```

## File Upload and Configuration

### Step 1: Upload Project Files
1. Compress your project folder (excluding node_modules)
2. Upload via cPanel File Manager to your domain folder
3. Extract the files
4. Ensure proper file permissions (755 for directories, 644 for files)

### Step 2: Environment Variables
Create a `.env` file in your project root:
```env
DATABASE_URL=mysql://your_username:your_password@localhost:3306/your_database_name
NODE_ENV=production
SESSION_SECRET=your-super-secure-session-secret-key-here
PORT=3000
```

### Step 3: Install Dependencies
Using cPanel Terminal or SSH:
```bash
cd /path/to/your/project
npm install --production
```

## Database Migration

### Step 1: Generate MySQL Schema
```bash
npm run db:generate
```

### Step 2: Push Schema to Database
```bash
npm run db:push
```

### Step 3: Verify Database Structure
Check that all tables were created properly:
- users
- accounts
- transactions
- payees
- bill_payments
- wire_transfers
- crypto_wallets
- crypto_transactions
- admin_logs
- third_party_payment_notices
- system_settings
- payment_providers
- payment_transactions

## Application Configuration

### Step 1: Update Package.json Scripts
Ensure your package.json has production scripts:
```json
{
  "scripts": {
    "start": "node server/index.js",
    "build": "npm run build:client && npm run build:server",
    "build:client": "vite build",
    "build:server": "tsc -p server/tsconfig.json"
  }
}
```

### Step 2: Build the Application
```bash
npm run build
```

### Step 3: Start the Application
```bash
npm start
```

## Security Configuration

### 1. SSL/TLS Setup
- Enable SSL through cPanel
- Force HTTPS redirects
- Update any hardcoded HTTP URLs

### 2. Environment Security
- Never commit `.env` files to version control
- Use strong database passwords
- Implement proper firewall rules

### 3. Application Security
- Set secure session configuration
- Enable CORS for your domain only
- Configure proper headers

## Troubleshooting

### Common Issues

#### Database Connection Errors
```
Error: ER_ACCESS_DENIED_ERROR
```
**Solution:** Verify database credentials and user privileges

#### Module Not Found Errors
```
Error: Cannot find module 'xyz'
```
**Solution:** Run `npm install` and ensure all dependencies are installed

#### Permission Errors
```
Error: EACCES: permission denied
```
**Solution:** Check file permissions (755 for directories, 644 for files)

#### Port Already in Use
```
Error: EADDRINUSE
```
**Solution:** Use cPanel's assigned port or check for conflicting processes

## Production Optimizations

### 1. Database Optimizations
- Enable query caching
- Set up proper indexes
- Configure connection pooling
- Regular database backups

### 2. Application Optimizations
- Enable gzip compression
- Configure static file caching
- Use CDN for assets
- Implement monitoring

### 3. Performance Monitoring
- Set up error logging
- Monitor database performance
- Track application metrics
- Configure alerts

## Backup and Maintenance

### 1. Database Backups
```bash
# Create backup
mysqldump -u username -p database_name > backup.sql

# Restore backup
mysql -u username -p database_name < backup.sql
```

### 2. File Backups
- Regular file system backups
- Version control integration
- Automated backup schedules

### 3. Updates and Maintenance
- Regular security updates
- Database optimization
- Log file management
- Performance monitoring

## Support and Resources

### Documentation
- Node.js MySQL2 Documentation
- Drizzle ORM MySQL Guide
- cPanel Node.js Documentation

### Common cPanel Commands
```bash
# Check Node.js version
node --version

# Check MySQL connection
mysql -u username -p -h localhost

# View running processes
ps aux | grep node

# Check application logs
tail -f logs/application.log
```

## Final Checklist

Before going live:
- [ ] Database connection tested
- [ ] All tables created successfully
- [ ] Application builds without errors
- [ ] Environment variables configured
- [ ] SSL certificate installed
- [ ] Admin user created
- [ ] Test transactions completed
- [ ] Backup strategy implemented
- [ ] Monitoring configured

## Post-Deployment Tasks

1. **Create Admin User**
   - Register first admin account
   - Configure system settings
   - Set up payment providers

2. **Test Core Features**
   - User registration/login
   - Account creation
   - Transaction processing
   - Wire transfers
   - Crypto wallet functionality

3. **Configure Business Settings**
   - Banking fees and limits
   - Wire transfer fees
   - Crypto transaction settings
   - Email notifications

## Need Help?

If you encounter issues during deployment:
1. Check the troubleshooting section
2. Verify all prerequisites are met
3. Review cPanel error logs
4. Contact your hosting provider for Node.js/MySQL support

---

**Note:** This platform is now fully compatible with MySQL databases and ready for cPanel deployment. The AI-powered financial assistant and all banking features will work seamlessly with your MySQL hosting environment.