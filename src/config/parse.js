import Parse from 'parse';

// Initialize Parse with your Back4App credentials
// Replace these with your actual Back4App Application ID and JavaScript Key
Parse.initialize(
  process.env.VITE_PARSE_APPLICATION_ID || '7IKRVXI98Jcs2dVi7Ox4RFI50SmsTCW7qfU6OnQ5',
  process.env.VITE_PARSE_JAVASCRIPT_KEY || 'Y4valukBFtbC5c1ooHx0wfPp1ND0VJc90cLtgB08'
);

// Set your Back4App server URL
Parse.serverURL = process.env.VITE_PARSE_SERVER_URL || 'https://parseapi.back4app.com/';

export default Parse;

