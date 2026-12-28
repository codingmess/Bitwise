import {createAPI} from './api.js';
const email=process.argv[2]?.trim().toLowerCase();
if(!email)throw Error('Usage: npm run admin -- student@example.com');
const {db}=createAPI();
if(!db.prepare('UPDATE users SET admin=1 WHERE email=?').run(email).changes)throw Error('Register this account first.');
db.close();console.log('Admin access granted.');
