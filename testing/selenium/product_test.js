
const { Builder, By, until } = require("selenium-webdriver");
const chrome = require("selenium-webdriver/chrome");
const fs = require("fs");
const path = require("path");

async function testProduct() {

    let driver = await new Builder()
        .forBrowser("chrome")
        .setChromeOptions(new chrome.Options())
        .build();

    try {

        console.log("TC03: Product Details Test Started");

        await driver.manage().window().maximize();

        await driver.get("http://127.0.0.1:5000/");

        await driver.wait(
            until.elementLocated(By.css("#grid .product .name")),
            15000
        );

        let productLinks = await driver.findElements(
            By.css("#grid .product .name")
        );

        let selectedProduct = null;

        for (let productLink of productLinks) {

            if (await productLink.isDisplayed()) {
                selectedProduct = productLink;
                break;
            }

        }

        if (selectedProduct === null) {
            throw new Error("No product was available on the homepage");
        }

        let productName = await selectedProduct.getText();

        console.log("Selected product:", productName);

        await driver.executeScript(
            "arguments[0].scrollIntoView({block: 'center'});",
            selectedProduct
        );

        await driver.sleep(1000);

        await driver.wait(
            until.elementIsVisible(selectedProduct),
            10000
        );

        await selectedProduct.click();

        await driver.wait(
            until.elementLocated(By.css("#detail h1")),
            10000
        );

        let detailHeading = await driver.findElement(
            By.css("#detail h1")
        ).getText();

        if (detailHeading.trim().length > 0) {
            console.log("PASS: Product details page opened");
        } else {
            throw new Error("Product name is missing from details page");
        }

        let quantity = await driver.findElement(By.id("qty"));

        let initialQuantity = await quantity.getText();

        if (initialQuantity.trim() === "1") {
            console.log("PASS: Initial quantity is 1");
        } else {
            throw new Error("Initial quantity is not 1");
        }

        let screenshotPath = path.join(
            __dirname,
            "..",
            "..",
            "docs",
            "screenshots",
            "Selenium",
            "TC03_Product",
            "TC03_ProductDetails.png"
        );

        fs.writeFileSync(
            screenshotPath,
            await driver.takeScreenshot(),
            "base64"
        );

        console.log("Screenshot saved:", screenshotPath);
        console.log("TC03 RESULT: PASS");

    } catch (error) {

        console.log("TC03 RESULT: FAIL");
        console.log(error.message);

    } finally {

        await driver.quit();

    }
}

testProduct();
