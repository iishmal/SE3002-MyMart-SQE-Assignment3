
const { Builder, By, until } = require("selenium-webdriver");
const chrome = require("selenium-webdriver/chrome");
const fs = require("fs");
const path = require("path");

async function testMissingUPI() {

    let driver = await new Builder()
        .forBrowser("chrome")
        .setChromeOptions(new chrome.Options())
        .build();

    try {

        await driver.manage().window().maximize();

        console.log("EG-01: Missing UPI Reference Test Started");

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

        await driver.get("http://127.0.0.1:5000/checkout");

        await driver.wait(
            until.elementLocated(By.id("form")),
            10000
        );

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
        await cityField.sendKeys("Mumbai");

        let upiOption = await driver.findElement(
            By.css('input[name="payment_method"][value="UPI"]')
        );

        if (!(await upiOption.isSelected())) {
            await upiOption.click();
        }

        let referenceField = await driver.findElement(
            By.name("upi_ref")
        );

        await referenceField.clear();

        console.log("PASS: UPI selected");
        console.log("PASS: Transaction reference left empty");

        let submitButton = await driver.findElement(
            By.id("submit")
        );

        await driver.executeScript(
            "arguments[0].scrollIntoView({block: 'center'});",
            submitButton
        );

        await driver.wait(
            until.elementIsEnabled(submitButton),
            10000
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

        if (errorText.includes(
            "Please enter your UPI ID / transaction reference."
        )) {
            console.log("PASS: Correct validation error displayed");
        } else {
            throw new Error("Unexpected error: " + errorText);
        }

        let screenshotPath = path.join(
            __dirname,
            "..",
            "..",
            "docs",
            "screenshots",
            "Selenium",
            "EG01_Missing_UPI"
        );

        fs.mkdirSync(screenshotPath, { recursive: true });

        await driver.executeScript(
            "window.scrollTo(0, 0);"
        );

        fs.writeFileSync(
            path.join(screenshotPath, "EG01_MissingUPI.png"),
            await driver.takeScreenshot(),
            "base64"
        );

        console.log("Screenshot saved");
        console.log("EG-01 RESULT: PASS");

    } catch (error) {

        console.log("EG-01 RESULT: FAIL");
        console.log(error.message);
        process.exitCode = 1;
    } finally {

        await driver.quit();

    }
}

testMissingUPI();
