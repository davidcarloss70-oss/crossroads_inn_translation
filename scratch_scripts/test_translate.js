async function test() {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=pt&dt=t&q=${encodeURIComponent("Hello, world!")}`;
  try {
    const res = await fetch(url);
    const json = await res.json();
    console.log('Result:', json[0][0][0]);
  } catch (err) {
    console.error('Error:', err);
  }
}
test();
