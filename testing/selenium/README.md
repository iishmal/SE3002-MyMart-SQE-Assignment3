# MyMart Selenium WebDriver Testing

## 1. Overview

Selenium WebDriver automation was performed on the MyMart Online Grocery Store using JavaScript and Chrome.

### Testing Environment

| Component | Version / Details |
|---|---|
| Operating System | Windows 10 |
| Node.js | 26.13.1 |
| npm | 11.20.0 |
| Selenium WebDriver | 4.54.0 |
| Browser | Google Chrome 158.0.8127.38 |
| Application | http://127.0.0.1:5000 |

## 2. Required Task 1 Test Cases

Three collective Task 1 test IDs were automated. SB-02 contains two separate execution conditions.

| Test ID | Scenario | Result |
|---|---|---|
| SB-02 | Cart delivery fee calculation below and above the free-delivery threshold | PASS |
| EG-01 | Checkout with missing UPI transaction reference | PASS |
| EG-02 | COD checkout with missing delivery city | PASS |

### 2.1 SB-02: Cart Delivery Calculation

**Test 1: Below Free-Delivery Threshold**

Input:
- Product: Potato
- Quantity: 2
- Product price: ₹27 each

Expected result:
- Subtotal: ₹54
- Delivery fee: ₹40
- Total: ₹94

Actual result:
- Subtotal: ₹54
- Delivery fee: ₹40
- Total: ₹94

**Result: PASS**

**Test 2: Free Delivery Threshold Reached**

Input:
- Product: Dishwash Liquid
- Quantity: 4
- Product price: ₹147.25 each

Expected result:
- Subtotal: ₹589
- Delivery fee: FREE
- Total: ₹589

Actual result:
- Subtotal: ₹589
- Delivery fee: FREE
- Total: ₹589

**Result: PASS**

Scripts:
- `sb02_cart_delivery_test.js`
- `sb02_free_delivery_test.js`

Screenshots:
- `docs/screenshots/Selenium/SB02_Cart_Delivery/SB02_BelowFreeDelivery.png`
- `docs/screenshots/Selenium/SB02_Cart_Delivery/SB02_FreeDelivery.png`

### 2.2 EG-01: Missing UPI Transaction Reference

**Input:**
- Payment method: UPI
- UPI reference: Empty
- Delivery details: Valid
- Shopping cart: Contains a product

**Expected Result:**

The application should reject checkout and display:

`Please enter your UPI ID / transaction reference.`

No order should be created.

**Actual Result:**

- The expected validation message was displayed.
- The customer remained on the checkout page.
- No order was placed.

**Result: PASS**

Script: `eg01_missing_upi_test.js`

Screenshot:

`docs/screenshots/Selenium/EG01_Missing_UPI/EG01_MissingUPI.png`

### 2.3 EG-02: Missing Delivery City

**Input:**
- Product: Full Cream Milk
- Quantity: 1
- Payment method: COD
- Delivery name: Valid
- Phone number: Valid
- Delivery address: Valid
- Delivery city: Empty
- Saved profile city: Empty

**Expected Result:**

The application should reject checkout and display:

`Please enter your delivery address and city.`

No order should be created, and the customer should remain on the checkout page.

**Actual Result:**

- The expected validation message was displayed.
- The customer remained on the checkout page.
- No order confirmation appeared.
- The order count remained unchanged.

**Result: PASS**

The saved profile city was temporarily cleared to satisfy the test precondition and restored to its original value after execution.

The browser-only `required` constraint was removed during automation so the request could reach the backend validation. No application source code was changed.

Script: `eg02_missing_city_test.js`

Screenshot:

`docs/screenshots/Selenium/EG02_Missing_City/EG02_MissingCity.png`

## 3. Additional Selenium Tests

These tests were executed as supplementary UI automation.

| Script | Test Scenario | Result |
|---|---|---|
| `homepage_test.js` | Homepage heading, search and product cards | PASS |
| `login_test.js` | Invalid login | PASS |
| `login_test.js` | Valid login | PASS |
| `product_test.js` | Product details and quantity display | PASS |

Screenshots are stored in:

- `docs/screenshots/Selenium/TC01_Homepage/`
- `docs/screenshots/Selenium/TC02_Login/`
- `docs/screenshots/Selenium/TC03_Product/`

## 4. Project Structure

```text
testing/
└── selenium/
    ├── eg01_missing_upi_test.js
    ├── eg02_missing_city_test.js
    ├── homepage_test.js
    ├── login_test.js
    ├── product_test.js
    ├── sb02_cart_delivery_test.js
    ├── sb02_free_delivery_test.js
    ├── package.json
    ├── package-lock.json
    └── README.md

docs/
└── screenshots/
    └── Selenium/
        ├── EG01_Missing_UPI/
        ├── EG02_Missing_City/
        ├── SB02_Cart_Delivery/
        ├── TC01_Homepage/
        ├── TC02_Login/
        └── TC03_Product/
```

## 5. How to Run

### Step 1: Start the Application

Start the MyMart Flask application and make sure it is accessible at:

`http://127.0.0.1:5000`

### Step 2: Install Selenium

Open PowerShell in the repository root and run:

```powershell
npm --prefix testing/selenium install
```

### Step 3: Configure Test Account Credentials

The four required test scripts use environment variables for the test customer credentials. Actual passwords are not stored in the JavaScript files.

Run these commands in the same PowerShell window:

```powershell
$env:MYMART_TEST_EMAIL = "testcustomer01@example.com"

$securePassword = Read-Host "Enter test customer password" -AsSecureString
$ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)

try {
    $env:MYMART_TEST_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
}
finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)
}
```

### Step 4: Prepare Test Preconditions

Before running each required test:

| Test | Required Precondition |
|---|---|
| SB-02 below threshold | Test customer's cart contains Potato ×1 |
| SB-02 free delivery | Test customer's cart is empty |
| EG-01 | Test customer's cart contains at least one product |
| EG-02 | Cart contains Full Cream Milk ×1 and saved profile city is empty |

For EG-02, restore the original profile city after testing.

### Step 5: Execute Required Selenium Tests

Run the scripts individually:

```powershell
node testing/selenium/sb02_cart_delivery_test.js
node testing/selenium/sb02_free_delivery_test.js
node testing/selenium/eg01_missing_upi_test.js
node testing/selenium/eg02_missing_city_test.js
```

### Step 6: Execute Supplementary Tests

```powershell
node testing/selenium/homepage_test.js
node testing/selenium/login_test.js
node testing/selenium/product_test.js
```

Execution logs are displayed in the terminal. Screenshots are saved under `docs/screenshots/Selenium`.

### Step 7: Clear Environment Variables

After testing, remove the credentials from the current PowerShell session:

```powershell
Remove-Item Env:MYMART_TEST_EMAIL
Remove-Item Env:MYMART_TEST_PASSWORD
```

## 6. Execution Summary

| Testing Category | Executions | Passed | Failed |
|---|---:|---:|---:|
| Required Task 1 Selenium tests | 4 | 4 | 0 |
| Supplementary Selenium tests | 4 | 4 | 0 |
| **Total** | **8** | **8** | **0** |

The four required executions represent three collective Task 1 test IDs because SB-02 contains two separate delivery-calculation conditions.

All reported results are based on actual execution against the local MyMart application.

## 7. Conclusion

Selenium WebDriver automation was successfully performed on the MyMart Online Grocery Store.

The required SB-02, EG-01 and EG-02 scenarios were executed successfully. Additional homepage, login and product-detail tests were also completed.

The tests verified cart delivery calculations, checkout validation and important customer interface functionality. Screenshots and JavaScript scripts are included as supporting evidence.