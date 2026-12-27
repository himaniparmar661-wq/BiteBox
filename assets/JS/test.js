
const prompt = require("prompt-sync")();
console.log("select your choice");
console.log("1. pizza");
console.log("2. pasta");
console.log("3. fries");
console.log("4. burger");

let choice = Number( prompt('Your Choice: '))

switch(choice)
{
    case "1": console.log("choose pizza: /n1.Corn Pizza"+
                               " \n2.margaritta pizza "+
                               " \n3.triplecheese pizza "+
                               " \n4.chicken pizza");
                                   break;
    case "2": console.log("choose pasta: /n1. /n2.  /n3. /n4."); break;
    case "3": console.log("choose fries: /n1. /n2.  /n3. /n4."); break;
    case "4": console.log("choose burger: /n1. /n2.  /n3. /n4."); break;
    default: console.log("currently not available!");
}
