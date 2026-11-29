const { Builder, By, until } = require("selenium-webdriver");
const chrome = require("selenium-webdriver/chrome");
const fs = require("fs");
const path = require("path");

async function testCartDelivery() {

    let driver = await new Builder()
        .forBrowser("chrome")
        .setChromeOptions(new chrome.Options())
        .build();

    try {

        await driver.manage().window().maximize();

        console.log("SB-02: Cart Delivery Test Started");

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

        await driver.get("http://127.0.0.1:5000/cart");

        await driver.wait(
            until.elementLocated(By.css(".cart-line")),
            10000
        );

        let productName = await driver.findElement(
            By.css(".cart-line .name")
        ).getText();

        if (productName.trim() !== "Potato") {
            throw new Error("Expected Potato in the cart");
        }

        console.log("PASS: Potato found in cart");

        await driver.executeScript(
            "document.querySelector('.cart-line .stepper button:last-child').click();"
        );

        await driver.wait(
            async () => {
                let cartText = await driver.executeScript(
                    "return document.body.innerText;"
                );

                return cartText.includes("₹54") &&
                       cartText.includes("₹40") &&
                       cartText.includes("₹94");
            },
            10000
        );

        console.log("PASS: Subtotal ₹54");
        console.log("PASS: Delivery ₹40");
        console.log("PASS: Total ₹94");

        let screenshotPath = path.join(
            __dirname,
            "..",
            "..",
            "docs",
            "screenshots",
            "Selenium",
            "SB02_Cart_Delivery"
        );

        fs.mkdirSync(screenshotPath, { recursive: true });

        fs.writeFileSync(
            path.join(screenshotPath, "SB02_BelowFreeDelivery.png"),
            await driver.takeScreenshot(),
            "base64"
        );

        console.log("Screenshot saved");
        console.log("SB-02 RESULT: PASS");

    } catch (error) {

        console.log("SB-02 RESULT: FAIL");
        console.log(error.message);
        process.exitCode = 1;
    } finally {

        await driver.quit();

    }
}

testCartDelivery();