
const { Builder, By, until } = require("selenium-webdriver");
const chrome = require("selenium-webdriver/chrome");
const fs = require("fs");
const path = require("path");

async function testMissingCity() {

    let driver = await new Builder()
        .forBrowser("chrome")
        .setChromeOptions(new chrome.Options())
        .build();

    try {

        await driver.manage().window().maximize();

        console.log("EG-02: Missing Delivery City Test Started");

        await driver.get("http://127.0.0.1:5000/login");

        await driver.wait(
            until.elementLocated(By.id("email")),
            10000
        );

        await driver.findElement(By.id("email"))
            .sendKeys(process.env.MYMART_TEST_EMAIL);

        await driver.findElement(By.id("password"))
            .sendKeys(process.env.MYMART_TEST_PASSWORD);

        await driver.findElement(By.id("submit")).click();

        await driver.wait(
            async () => !(await driver.getCurrentUrl()).includes("/login"),
            15000
        );

        console.log("PASS: Test Customer logged in");

        await driver.get("http://127.0.0.1:5000/cart");

        await driver.wait(
            until.elementLocated(By.css(".cart-line")),
            10000
        );

        let productName = await driver.findElement(
            By.css(".cart-line .name")
        ).getText();

        let quantity = await driver.findElement(
            By.css(".cart-line .stepper span")
        ).getText();

        if (productName.trim() !== "Full Cream Milk" ||
            quantity.trim() !== "1") {
            throw new Error("Expected Full Cream Milk quantity 1 in cart");
        }

        console.log("PASS: Full Cream Milk quantity 1 found in cart");

        await driver.findElement(
            By.css('a[href="/checkout"]')
        ).click();

        await driver.wait(
            until.elementLocated(By.id("form")),
            10000
        );

        console.log("PASS: Checkout page opened");

        let nameField = await driver.findElement(
            By.name("delivery_name")
        );

        await nameField.clear();
        await nameField.sendKeys("Test Customer");

        let phoneField = await driver.findElement(
            By.name("delivery_phone")
        );

        await phoneField.clear();
        await phoneField.sendKeys("9876543210");

        let addressField = await driver.findElement(
            By.name("delivery_address")
        );

        await addressField.clear();
        await addressField.sendKeys("Test Street 123");

        let cityField = await driver.findElement(
            By.name("delivery_city")
        );

        await cityField.clear();

        let cityValue = await driver.executeScript(
            "return arguments[0].value;",
            cityField
        );

        if (cityValue.trim() !== "") {
            throw new Error("Delivery city field is not empty");
        }

        let codOption = await driver.findElement(
            By.css('input[name="payment_method"][value="COD"]')
        );

        await driver.executeScript(
            "arguments[0].checked = true; arguments[0].dispatchEvent(new Event('change', {bubbles: true}));",
            codOption
        );

        if (!(await codOption.isSelected())) {
            throw new Error("COD payment method was not selected");
        }

        console.log("PASS: COD selected");
        console.log("PASS: Delivery name, phone and address entered");
        console.log("PASS: Delivery city left empty");

        await driver.executeScript(
            "arguments[0].removeAttribute('required');",
            cityField
        );

        console.log("INFO: Browser required constraint removed for backend validation");

        let submitButton = await driver.findElement(
            By.id("submit")
        );

        await driver.executeScript(
            "arguments[0].scrollIntoView({block: 'center'});",
            submitButton
        );

        await driver.executeScript(
            "arguments[0].click();",
            submitButton
        );

        let error = await driver.wait(
            until.elementLocated(By.id("error")),
            10000
        );

        await driver.wait(
            async () => {
                return (await error.getText()).trim().length > 0;
            },
            10000
        );

        let errorText = await error.getText();

        if (!errorText.includes(
            "Please enter your delivery address and city."
        )) {
            throw new Error("Unexpected validation message: " + errorText);
        }

        console.log("PASS: Correct missing-city error displayed");

        let currentUrl = await driver.getCurrentUrl();

        if (!currentUrl.includes("/checkout")) {
            throw new Error("Customer did not remain on checkout page");
        }

        console.log("PASS: Customer remained on checkout page");
        console.log("PASS: No order confirmation displayed");

        let screenshotPath = path.join(
            __dirname,
            "..",
            "..",
            "docs",
            "screenshots",
            "Selenium",
            "EG02_Missing_City"
        );

        fs.mkdirSync(screenshotPath, { recursive: true });

        await driver.executeScript("window.scrollTo(0, 0);");

        fs.writeFileSync(
            path.join(screenshotPath, "EG02_MissingCity.png"),
            await driver.takeScreenshot(),
            "base64"
        );

        console.log("Screenshot saved");
        console.log("EG-02 RESULT: PASS");

    } catch (error) {

        console.log("EG-02 RESULT: FAIL");
        console.log(error.message);
        process.exitCode = 1;
    } finally {

        await driver.quit();

    }
}

testMissingCity();
