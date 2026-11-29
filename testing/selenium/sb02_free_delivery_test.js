
const { Builder, By, until } = require("selenium-webdriver");
const chrome = require("selenium-webdriver/chrome");
const fs = require("fs");
const path = require("path");

async function testFreeDelivery() {

    let driver = await new Builder()
        .forBrowser("chrome")
        .setChromeOptions(new chrome.Options())
        .build();

    try {

        await driver.manage().window().maximize();

        console.log("SB-02: Free Delivery Test Started");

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

        await driver.get("http://127.0.0.1:5000/product?id=104");

        await driver.wait(
            until.elementLocated(By.id("plus")),
            10000
        );

        console.log("PASS: Dishwash Liquid product page opened");

        for (let i = 0; i < 3; i++) {
            await driver.findElement(By.id("plus")).click();
        }

        let quantity = await driver.findElement(By.id("qty")).getText();

        if (quantity.trim() !== "4") {
            throw new Error("Expected product quantity 4, found " + quantity);
        }

        console.log("PASS: Product quantity set to 4");

        await driver.findElement(By.id("add")).click();

        await driver.get("http://127.0.0.1:5000/cart");

        await driver.wait(
            until.elementLocated(By.css(".cart-line")),
            10000
        );

        await driver.wait(
            async () => {
                let cartText = await driver.executeScript(
                    "return document.body.innerText;"
                );

                return cartText.includes("₹589") &&
                       cartText.includes("FREE");
            },
            10000
        );

        let cartText = await driver.executeScript(
            "return document.body.innerText;"
        );

        if (!cartText.includes("Dishwash Liquid")) {
            throw new Error("Dishwash Liquid not found in cart");
        }

        console.log("PASS: Subtotal ₹589");
        console.log("PASS: Delivery FREE");
        console.log("PASS: Total ₹589");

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
            path.join(screenshotPath, "SB02_FreeDelivery.png"),
            await driver.takeScreenshot(),
            "base64"
        );

        console.log("Screenshot saved");
        console.log("SB-02 FREE DELIVERY RESULT: PASS");

    } catch (error) {

        console.log("SB-02 FREE DELIVERY RESULT: FAIL");
        console.log(error.message);
        process.exitCode = 1;
    } finally {

        await driver.quit();

    }
}

testFreeDelivery();
