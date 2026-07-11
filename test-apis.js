

async function runTests() {
  console.log('Testing Authentication (Register)...');
  const resAuth = await fetch('http://localhost:5000/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Test User API',
      email: 'test_api@example.com',
      password: 'password123',
      role: 'student'
    })
  });
  
  let token = '';
  if (resAuth.status === 400) {
    // maybe user already exists, let's login
    const resLogin = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'test_api@example.com',
        password: 'password123'
      })
    });
    const dataLogin = await resLogin.json();
    token = dataLogin.data.token;
    console.log('Login successful, token retrieved.');
  } else {
    const dataAuth = await resAuth.json();
    token = dataAuth.data.token;
    console.log('Registration successful, token retrieved.');
  }

  console.log('Testing GET /api/subjects...');
  const resSub = await fetch('http://localhost:5000/api/subjects', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  console.log(`Subjects Status: ${resSub.status}`);
  const dataSub = await resSub.json();
  console.log("Subjects response data:", dataSub);
  console.log(`Subjects returned: ${dataSub.data ? dataSub.data.length : 0} items`);
  
  let subjectId = null;
  if (dataSub.data && dataSub.data.length > 0) {
    subjectId = dataSub.data[0]._id;
  }

  if (subjectId) {
    console.log(`Testing GET /api/subjects/${subjectId}...`);
    const resSingleSub = await fetch(`http://localhost:5000/api/subjects/${subjectId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    console.log(`Single Subject Status: ${resSingleSub.status}`);
    
    console.log('Testing GET /api/search?q=test...');
    const resSearch = await fetch(`http://localhost:5000/api/search?q=test`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    console.log(`Search Status: ${resSearch.status}`);
    const dataSearch = await resSearch.json();
    console.log(`Search results: Topics: ${dataSearch.data?.topics?.length || 0}, Resources: ${dataSearch.data?.resources?.length || 0}`);
  }
}

runTests().catch(console.error);
