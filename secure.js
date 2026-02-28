import * as Keychain from 'react-native-keychain';
import DOMPurify from 'dompurify'; //Uses a massive list of known attack patterns to scrub HTML
import { fetch } from 'react-native-ssl-pinning'; //Ensures that the app only communicates with trusted servers by validating their SSL certificates

//SAFE DISPLAY IS DROP IN GO(DROP IN components/SafeDisplay.js) but run npm install dompurify and use header

export const SafeDisplay = ({ userInput }) => { 
    
    //strings preventing "Type Confusion" where an attacker might try to pass object or array instead of string

    const sanitizedInput = DOMPurify.sanitize(userInput); //Cleans user input of any malicious code
    return (
        <div dangerouslySetInnerHTML={{ __html: sanitizedInput }} />
        //Usually, react blocks this to protect you, By using sanitizer first we make it safe to use. 
    );
};


//FOLLOWING CODE MUST REPLACE : AsyncStorage.setItem('token', val) and replaced by saveToken(val) 
//MUST BE DONE IN STAGING ENVIRONMENT FIRST BECAUSE OF PINNING THE WRONG CERTIFICATE

//Save token in device's hardware vault
async function saveToken(token) {
    await Keychain.setGenericPassword('token', token);
    //Encrypts token with a hardware-backed key that never leaves the device, even if a hacker 
    //steals the phone, they can't access the token without the user's biometric or passcode authentication.
}

//Retrieve Token from device's hardware vault
async function getToken() {
    const credentials = await Keychain.getGenericPassword();
    return credentials ? credentials.password : null;
    //Asks the hardware to decrypt the session. If the user has a passcode or biometric, we can configure this to require faceID before token is released
}
/* Accidently stored JWT tokens or user data in AsyncStorage ? Just a plaintext file.
Anyone with jailrooted phone could steal sessions */
//@param {{ userInput: string }} Props

fetch("https://example.com/api/data", {
    method: "GET",
    sslPinning: {
        certs: ["mycert"] //Only allows communication with servers that have the specified SSL certificate, 
        // preventing man-in-the-middle attacks where hackers intercept and modify data in transit.)
    },
    headers: {
        Accept: "application/json",
    }
})
.then(responde => console.log("Secure Connection Established"))
.catch(err => console.error("SECURITY ALERT: Possible Interception Attempt"));

//PowerShell ->

//1. Imagine a club member named "Alex" is working on a feature for the SHPE app.
//2. Coding: Alex writes some JavaScript. They accidentally leave a test API key in a variable: const apiKey = "12345-SECRET";.
//3. The Commit: Alex types git commit -m "Added login feature" and hits Enter.
//4. The Trigger (Husky): Before the commit is actually saved, Husky "wakes up." It looks at its configuration and sees: "Wait, before any commit happens, I am required to run npm run lint."
//5. The Inspection (Linting): The Linter scans the code. It sees the apiKey and the security plugin triggers an error: "High Risk: Potential secret detected."
//6. The Block: The Linter sends an "Exit Code 1" (an error signal) back to Git.
//7. The Result: Git cancels the commit. Alex sees a big red error message in their terminal. The code never leaves Alex's computer.

// BASH COMMAND: npx husky-init && npm install
//1. commit .husky folder to GitHub
//2. open .husky/pre-commit
//3. change the last line to: npm run lint
//4. In project's package.json add following script
//"scripts": {
//   "lint": "eslint . --ext .js,.jsx"
//}

// Husky is a tool that hooks into git commands and members computer and puts security checks in place. 
// For example, before a commit is made, Husky can run a script that checks for any secrets (like API keys) 
// accidentally left in the code. If it finds any, it will block the commit and alert the developer to remove them. 
// This helps prevent sensitive information from being pushed to public repositories where attackers could easily find and exploit them.

//BASH COMMAND: npm run lint / ENSURE MEMBER DOESNT ALREADY HAVE .eslintrc file to avoid overwriting existing rules

//Linting is the process of analyzing code for potential errors, bugs, or stylistic issues. 
//By running a linting tool before committing code, developers can catch and fix issues early on, 
//which helps improve code quality and maintainability. It can also enforce coding standards and best practices, 
//making it easier for teams to collaborate and maintain a consistent codebase.

