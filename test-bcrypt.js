import bcrypt from 'bcrypt';
const password = 'myPassword123';
const hash = await bcrypt.hash(password, 10);
console.log(hash);
bcrypt.compare(password, hash).then((result) => {
  console.log(result); // true
});
bcrypt.compare('wrongPassword', hash).then((result) => {
  console.log(result); // false
});