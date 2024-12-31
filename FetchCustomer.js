import { FetchAllCustomerDetail } from './src/Crontab_FetchCustomerDetail.js';

const dateParam = process.argv[2];
FetchAllCustomerDetail(dateParam);