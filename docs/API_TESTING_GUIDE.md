# API Testing Guide - Ethioz Rental Platform

## 🎯 Overview

This guide shows you how to test your backend API using multiple tools:
1. **Postman** - Industry standard API testing
2. **Thunder Client** - VS Code extension
3. **Supabase Dashboard** - Direct database testing
4. **cURL** - Command line testing

---

## 📦 Option 1: Postman (Recommended)

### Setup

1. **Install Postman**
   - Download from: https://www.postman.com/downloads/
   - Or use web version: https://web.postman.com/

2. **Import Collection**
   - Open Postman
   - Click "Import" button
   - Select `api-testing/Ethioz-Rental-API.postman_collection.json`
   - Collection will be imported with all endpoints

3. **Configure Environment Variables**
   - Click on "Ethioz Rental Platform API" collection
   - Go to "Variables" tab
   - Set these values:
     ```
     supabase_url: https://your-project.supabase.co
     supabase_anon_key: your-anon-key-here
     ```

### Testing Workflow

#### Step 1: Authentication
```
1. Run "Register User" to create account
2. Run "Login User" to get access token
   - Token is automatically saved to variables
3. Run "Get Current User" to verify login
```

#### Step 2: Test Equipment
```
1. Run "Create Equipment" to add listing
2. Run "Get All Equipment" to see listings
3. Run "Get Equipment by ID" for details
4. Run "Search Equipment by Category" to filter
```

#### Step 3: Test Bookings
```
1. Run "Create Booking" to request rental
2. Run "Get My Bookings" to see bookings
3. Run "Update Booking Status" to approve/reject
```

#### Step 4: Test Payments
```
1. Run "Create Payment" to record payment
2. Run "Get My Payments" to see payment history
```

#### Step 5: Test Reviews
```
1. Run "Create Review" to add review
2. Run "Get Equipment Reviews" to see reviews
```

### Postman Features

**Tests Tab:**
```javascript
// Automatically s