       //array//

let a = [1, 5, 6, 3, 4]; 

a.push(10);
console.log("1. push(5):", a);

a.pop();
console.log("2. pop():", a);

a.unshift(2);
console.log("3. unshift(2):", a);

a.shift();
console.log("4. shift():", a);

console.log(a.length);
console.log(a.sort((x,y ) => y-x ));

console.log(a.reverse());
console.log(a.includes(7));
console.log(a.includes(20));

const nestedA = [9, [8, 7], [6, [0, 1]]];
console.log(nestedA[2][1][0]);

console.log(nestedA.flat(2));
console.log("N",a);

console.log([1, 2, 3].flatMap(n => [n, n * 2]));






