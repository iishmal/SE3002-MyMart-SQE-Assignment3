# MyMart Performance Testing

## Objective

Performance testing was conducted using Apache JMeter to evaluate the MyMart product API under two different concurrent user loads.

## Endpoint Tested

- Method: GET
- URL: http://localhost:5000/api/products
- Application: MyMart Online Grocery Store

## Test Configurations

| Setting | Configuration 1 | Configuration 2 |
|---|---:|---:|
| Virtual Users | 5 | 20 |
| Ramp-up Period | 10 seconds | 10 seconds |
| Loop Count | 10 | 10 |
| Total Requests | 50 | 200 |

## Performance Results

| Metric | 5 Users | 20 Users |
|---|---:|---:|
| Samples | 50 | 200 |
| Average Response Time | 27 ms | 11 ms |
| Minimum Response Time | 11 ms | 7 ms |
| Maximum Response Time | 269 ms | 145 ms |
| Standard Deviation | 36.75 ms | 10.82 ms |
| Error Rate | 0% | 0% |
| Throughput | 6.06428/sec | 20.79434/sec |

## Observation

Both configurations completed successfully without failed requests.

The 20-user configuration recorded a higher throughput and a lower average response time than the 5-user configuration.

These results represent individual test runs on a locally deployed application and should not be treated as a definitive capacity limit.

## Included Files

- MyMart_Performance_Test_5_Users.jmx: JMeter test plan for 5 virtual users.
- MyMart_Performance_Test_20_Users.jmx: JMeter test plan for 20 virtual users.
- 5_Users_Results.csv: 5-user result data.
- 5_Users_summaryReport.csv: 5-user summary report.
- 20_Users_AggregateReport.csv: 20-user aggregate report.
- 20_Users_summaryReport.csv: 20-user summary report.
- README.md: This documentation.

Both test plans use the same endpoint, ramp-up period, loop count and HTTP response assertion. The View Results Tree listener is excluded from the final load-test plans.
