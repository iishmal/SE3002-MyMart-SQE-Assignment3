
const { Builder, By, until } = require("selenium-webdriver");
const chrome = require("selenium-webdriver/chrome");
const fs = require("fs");
const path = require("path");

async function testHomepage() {

    let driver = await new Builder()
        .forBrowser("chrome")
        .setChromeOptions(new chrome.Options())
        .build();

    try {

        console.log("TC01: Homepage Test Started");

        await driver.manage().window().maximize();

        await driver.get("http://127.0.0.1:5000/");

        await driver.wait(
            until.elementLocated(By.css("h1")),
            10000
        );

        let heading = await driver.findElement(By.css("h1")).getText();

        if (heading === "Fresh groceries, delivered fast.") {
            console.log("PASS: Homepage heading is correct");
        } else {
            throw new Error("Homepage heading does not match");
        }

        let search = await driver.findElement(By.id("q"));

        if (await search.isDisplayed()) {
            console.log("PASS: Search field is visible");
        }

        await driver.wait(
            until.elementLocated(By.css("#grid .product")),
            15000
        );

        console.log("PASS: Products are displayed");

        let screenshotPath = path.join(
            __dirname,
            "..",
            "..",
            "docs",
            "screenshots",
            "Selenium",
            "TC01_Homepage",
            "TC01_Homepage.png"
        );

        let screenshot = await driver.takeScreenshot();

        fs.writeFileSync(screenshotPath, screenshot, "base64");

        console.log("Screenshot saved:", screenshotPath);
        console.log("TC01 RESULT: PASS");

    } catch (error) {

        console.log("TC01 RESULT: FAIL");
        console.log(error.message);

    } finally {

        await driver.quit();

    }
}

testHomepage();
