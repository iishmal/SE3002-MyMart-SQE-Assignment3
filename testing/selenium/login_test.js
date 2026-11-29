
const { Builder, By, until } = require("selenium-webdriver");
const chrome = require("selenium-webdriver/chrome");
const fs = require("fs");
const path = require("path");

async function testLogin() {

    let driver = await new Builder()
        .forBrowser("chrome")
        .setChromeOptions(new chrome.Options())
        .build();

    try {

        await driver.manage().window().maximize();

        await driver.get("http://127.0.0.1:5000/login");

        await driver.wait(
            until.elementLocated(By.id("email")),
            10000
        );

        // TC02-A: Invalid Login

        console.log("TC02-A: Invalid Login Test Started");

        await driver.findElement(By.id("email"))
            .sendKeys("wronguser@example.com");

        await driver.findElement(By.id("password"))
            .sendKeys("WrongPass123");

        await driver.findElement(By.id("submit")).click();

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

        if (errorText.includes("Invalid email or password.")) {
            console.log("PASS: Invalid login error displayed");
        } else {
            throw new Error("Expected invalid login error was not displayed");
        }

        let invalidScreenshot = path.join(
            __dirname,
            "..",
            "..",
            "docs",
            "screenshots",
            "Selenium",
            "TC02_Login",
            "TC02_InvalidLogin.png"
        );

        fs.writeFileSync(
            invalidScreenshot,
            await driver.takeScreenshot(),
            "base64"
        );

        console.log("Invalid login screenshot saved");

        // TC02-B: Valid Login

        console.log("TC02-B: Valid Login Test Started");

        let emailField = await driver.findElement(By.id("email"));
        let passwordField = await driver.findElement(By.id("password"));

        await emailField.clear();
        await passwordField.clear();

        await emailField.sendKeys("ananya.gupta1@example.com");
        await passwordField.sendKeys("Customer@123");

        await driver.findElement(By.id("submit")).click();

        await driver.wait(
            async () => {
                return !(await driver.getCurrentUrl()).includes("/login");
            },
            15000
        );

        let currentUrl = await driver.getCurrentUrl();

        if (currentUrl.includes("127.0.0.1:5000")) {
            console.log("PASS: Valid login redirected successfully");
        } else {
            throw new Error("Valid login redirect failed");
        }

        let validScreenshot = path.join(
            __dirname,
            "..",
            "..",
            "docs",
            "screenshots",
            "Selenium",
            "TC02_Login",
            "TC02_ValidLogin.png"
        );

        fs.writeFileSync(
            validScreenshot,
            await driver.takeScreenshot(),
            "base64"
        );

        console.log("Valid login screenshot saved");
        console.log("TC02 RESULT: PASS");

    } catch (error) {

        console.log("TC02 RESULT: FAIL");
        console.log(error.message);

    } finally {

        await driver.quit();

    }
}

testLogin();
