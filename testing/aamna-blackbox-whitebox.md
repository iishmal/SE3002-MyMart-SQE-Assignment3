
# Aamna's Black-Box and White-Box Testing Contribution

**Project:** MyMart – Online Grocery Store  
**Course:** Software Quality Engineering  
**Tester:** Aamna  
**Section:** BSE-5B  
**Date:** 29 November 2026

---

# 1. Black-Box Testing

Black-box testing was performed to verify the functionality of MyMart without examining its internal implementation.

Two testing techniques were used:

1. Decision Table Testing
2. State Transition Testing

A total of four black-box test cases were executed.

## 1.1 Decision Table Testing

**Objective:** Verify that the checkout system handles valid and invalid payment conditions correctly.

### Test Case DT-01: Successful COD Checkout

| Field | Description |
|---|---|
| Test ID | DT-01 |
| Objective | Verify successful checkout using Cash on Delivery |
| Preconditions | Customer logged in; product available in stock |
| Product | Burger Buns ×1 |
| Payment | COD |
| UPI reference | Empty |
| Delivery details | Valid |

**Test Steps**

1. Log in as a customer.
2. Add Burger Buns ×1 to the cart.
3. Open checkout.
4. Enter valid delivery details.
5. Select COD.
6. Leave the UPI reference empty.
7. Click Place Order.

**Expected Result**

The order should be created successfully with status Placed and payment status Pending. The cart should become empty.

**Actual Result**

- Order created: MM2611-00421.
- Order status: Placed.
- Payment method: COD.
- Payment status: Pending.
- Order total: ₹76.80.
- Order appeared in order history.
- Cart became empty.

**Status: PASS**

**Screenshot Evidence**

![DT-01 Cart](../docs/screenshots/BlackBox/Decision_Table/DT01_01_Cart.png)

![DT-01 Checkout](../docs/screenshots/BlackBox/Decision_Table/DT01_02_Checkout.png)

![DT-01 Order Success](../docs/screenshots/BlackBox/Decision_Table/DT01_03_OrderSuccess.png)

![DT-01 Order History](../docs/screenshots/BlackBox/Decision_Table/DT01_04_OrderHistory.png)

![DT-01 Empty Cart](../docs/screenshots/BlackBox/Decision_Table/DT01_05_EmptyCart.png)

### Test Case DT-02: Missing UPI Transaction Reference

| Field | Description |
|---|---|
| Test ID | DT-02 |
| Objective | Verify checkout rejection when the UPI reference is missing |
| Preconditions | Customer logged in; cart contains a product |
| Product | Potato ×1 |
| Payment | UPI |
| UPI reference | Empty |
| Delivery details | Valid |

**Test Steps**

1. Log in as a customer.
2. Add Potato ×1 to the cart.
3. Open checkout.
4. Enter valid delivery details.
5. Select UPI.
6. Leave the transaction reference empty.
7. Click Place Order.

**Expected Result**

The application should reject checkout and display:

`Please enter your UPI ID / transaction reference.`

No order should be created.

**Actual Result**

- Expected validation message displayed.
- No order confirmation appeared.
- Potato remained in the cart.

**Status: PASS**

**Screenshot Evidence**

![DT-02 Missing UPI](../docs/screenshots/BlackBox/Decision_Table/DT02_01_MissingUPI.png)

![DT-02 Validation Error](../docs/screenshots/BlackBox/Decision_Table/DT02_02_Error.png)

---

## 1.2 State Transition Testing

**Objective:** Verify that MyMart allows valid order-state transitions and rejects invalid transitions.

### Order States and Allowed Transitions

| Current State | Allowed Next State |
|---|---|
| Placed | Packed, Cancelled |
| Packed | Shipped, Cancelled |
| Shipped | Delivered, Cancelled |
| Delivered | No further transition |
| Cancelled | No further transition |

Delivered and Cancelled are terminal states.

### Test Case ST-01: Valid Order Status Transition

| Field | Description |
|---|---|
| Test ID | ST-01 |
| Objective | Verify a valid order-state transition |
| Initial State | Placed |
| Action | Admin changes order status to Packed |
| Order Number | MM2611-00421 |

**Expected Result**

The application should allow the transition from Placed to Packed.

**Actual Result**

The admin dashboard successfully updated the order status to Packed.

**Status: PASS**

**Screenshot Evidence**

![ST-01 Valid Transition](../docs/screenshots/BlackBox/State_Transition/ST01_01_ValidTransition.png)

### Test Case ST-02: Invalid Order Status Transition

| Field | Description |
|---|---|
| Test ID | ST-02 |
| Objective | Verify that a Delivered order cannot return to Shipped |
| Initial State | Delivered |
| Attempted State | Shipped |
| Order Number | MM2609-00412 |
| Database ID | 412 |
| Request | PATCH /api/admin/orders/412 |

**Expected Result**

The backend should reject the invalid transition and keep the order in Delivered state.

**Actual Result**

- HTTP response: 400 Bad Request.
- Error message: `Cannot change an order from Delivered to Shipped.`
- Database status remained Delivered.

**Status: PASS**

**Screenshot Evidence**

![ST-02 Final Status](../docs/screenshots/BlackBox/State_Transition/ST02_01_FinalStatus.png)

![ST-02 Rejection](../docs/screenshots/BlackBox/State_Transition/ST02_02_Rejection.png)

---

# 2. White-Box Testing

White-box testing was performed by examining the internal structure and logic of a selected function.

## 2.1 Selected Function

**Function:** `_validate_qty(product, qty)`  
**Source file:** `backend/app/api/cart.py`

The function checks whether the requested quantity of a product is valid. It validates:

- Minimum quantity.
- Maximum quantity allowed.
- Available product stock.
- Whether the product is completely out of stock.

### Source Code

```python
def _validate_qty(product, qty):
    max_qty = current_app.config["MAX_QTY_PER_ITEM"]

    if qty < 1:
        raise ApiError("Quantity must be at least 1.")

    if qty > max_qty:
        raise ApiError(
            f"You can buy at most {max_qty} of an item per order."
        )

    if qty > product.stock:
        if product.stock == 0:
            raise ApiError(f"{product.name} is out of stock.")

        raise ApiError(
            f"Only {product.stock} units of {product.name} are available."
        )
```

**Testing configuration:** `MAX_QTY_PER_ITEM = 10`

## 2.2 Control Flow Graph (CFG)

The CFG below is the original diagram extracted from the submitted DOCX report. The same node numbering, edges, decisions and execution paths are retained.

![Original CFG of validate quantity function](../docs/diagrams/CFG_validate_qty.png)

The function contains four decision points:

1. Is the quantity less than 1?
2. Is the quantity greater than the maximum allowed quantity?
3. Is the quantity greater than available product stock?
4. Is the product stock equal to zero?

## 2.3 Node Identification

| Node | Statement |
|---|---|
| 1 | Start |
| 2 | Get maximum quantity |
| 3 | Check `qty < 1` |
| 4 | Raise minimum quantity error |
| 5 | Check `qty > max_qty` |
| 6 | Raise maximum quantity error |
| 7 | Check `qty > product.stock` |
| 8 | Check `product.stock == 0` |
| 9 | Raise out-of-stock error |
| 10 | Raise insufficient-stock error |
| 11 | End |

## 2.4 Edge Identification

| Edge | Connection | Condition |
|---|---|---|
| E1 | 1 → 2 | Start |
| E2 | 2 → 3 | Read maximum quantity |
| E3 | 3 → 4 | True |
| E4 | 4 → 11 | Error |
| E5 | 3 → 5 | False |
| E6 | 5 → 6 | True |
| E7 | 6 → 11 | Error |
| E8 | 5 → 7 | False |
| E9 | 7 → 8 | True |
| E10 | 7 → 11 | False |
| E11 | 8 → 9 | True |
| E12 | 9 → 11 | Error |
| E13 | 8 → 10 | False |
| E14 | 10 → 11 | Error |

## 2.5 Cyclomatic Complexity Calculation

Cyclomatic complexity represents the number of linearly independent paths in a program.

**Formula:**

`M = E - N + 2P`

Where:

- E = Number of edges
- N = Number of nodes
- P = Number of connected components

**Values:**

- E = 14
- N = 11
- P = 1

**Calculation:**

`M = 14 - 11 + 2(1)`

`M = 14 - 11 + 2`

`M = 5`

### Alternative Method

`M = Number of decision points + 1`

There are four decision points:

`M = 4 + 1 = 5`

**Final Cyclomatic Complexity = 5**

Therefore, five independent paths are required for basic basis-path coverage.

## 2.6 Independent Execution Paths

| Path | Execution Sequence |
|---|---|
| P1 | 1 → 2 → 3(True) → 4 → 11 |
| P2 | 1 → 2 → 3(False) → 5(True) → 6 → 11 |
| P3 | 1 → 2 → 3(False) → 5(False) → 7(True) → 8(True) → 9 → 11 |
| P4 | 1 → 2 → 3(False) → 5(False) → 7(True) → 8(False) → 10 → 11 |
| P5 | 1 → 2 → 3(False) → 5(False) → 7(False) → 11 |

## 2.7 White-Box Path-Coverage Test Cases

Testing configuration: `MAX_QTY_PER_ITEM = 10`

### WB-01: Minimum Quantity Validation

| Field | Value |
|---|---|
| Test ID | WB-01 |
| Path | P1 |
| Quantity | 0 |
| Product stock | 5 |

**Expected Result:** Raise `Quantity must be at least 1.`

**Actual Result:** Quantity must be at least 1.

**Status: PASS**

### WB-02: Maximum Quantity Validation

| Field | Value |
|---|---|
| Test ID | WB-02 |
| Path | P2 |
| Quantity | 11 |
| Product stock | 20 |

**Expected Result:** Raise `You can buy at most 10 of an item per order.`

**Actual Result:** You can buy at most 10 of an item per order.

**Status: PASS**

### WB-03: Product Out of Stock

| Field | Value |
|---|---|
| Test ID | WB-03 |
| Path | P3 |
| Quantity | 5 |
| Product stock | 0 |
| Product name | Test Product |

**Expected Result:** Raise `Test Product is out of stock.`

**Actual Result:** Test Product is out of stock.

**Status: PASS**

### WB-04: Insufficient Available Stock

| Field | Value |
|---|---|
| Test ID | WB-04 |
| Path | P4 |
| Quantity | 5 |
| Product stock | 3 |
| Product name | Test Product |

**Expected Result:** Raise `Only 3 units of Test Product are available.`

**Actual Result:** Only 3 units of Test Product are available.

**Status: PASS**

### WB-05: Valid Quantity

| Field | Value |
|---|---|
| Test ID | WB-05 |
| Path | P5 |
| Quantity | 5 |
| Product stock | 8 |

**Expected Result:** Validation completes without raising an ApiError.

**Actual Result:** Validation completed successfully. No error was raised.

**Status: PASS**

## 2.8 White-Box Execution Method

The actual `_validate_qty()` function was imported from `backend.app.api.cart` and executed inside a Flask application context.

A small Flask test application was configured with `MAX_QTY_PER_ITEM = 10`.

Simple product objects supplied the product names and stock values. Each test was executed separately, and its actual output was checked against the expected error or successful validation.

All five independent paths were covered successfully.

---

# 3. Overall Black-Box and White-Box Execution Summary

| Testing Technique | Test Cases | Passed | Failed |
|---|---:|---:|---:|
| Decision Table Testing | 2 | 2 | 0 |
| State Transition Testing | 2 | 2 | 0 |
| White-Box Basis Path Testing | 5 | 5 | 0 |
| **Total** | **9** | **9** | **0** |

# 4. Conclusion

Black-box testing verified successful COD checkout, missing UPI reference validation, valid order-state transition and rejection of an invalid order-state transition.

White-box testing analyzed `_validate_qty()` using its source code, control flow graph, nodes, edges, independent paths and cyclomatic complexity.

The calculated cyclomatic complexity was 5, and all five independent paths were executed successfully.

All nine documented black-box and white-box test cases passed.

The corresponding screenshots, CFG image and execution evidence are included in the repository.
