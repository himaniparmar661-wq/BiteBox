//console.log("hello");
//var i = 1;
//while(1<=10){
   // if(i>=1 && i<=4){
      //  console.log("floor skipped")
       // continue;
   // }
    //else if(i==5){
       // consol.log("reach to 5th floor")
       // i++;
       // break
   // }
   // else{
       // console.log("floor no.", 1)
   // }
//i++;
//}

// const prompt = require("prompt-sync")();
// let num = Number(prompt("enter num"));
// let count = 0; let sum = 0;
// while(num>0){
//     var rem = Math.floor(num%10);
//     sum = sum + rem;
//     num = Math.floor(num/10);
//     count++;
// }
// console.log("Total count of digits: ",count);
// console.log("sum of digits :", sum);

const prompt = require("prompt-sync")();
let num = prompt("enter num");
for (let i=1; i <=10;i++){
    console.log(num, "*", i, "=",num*i)
}

