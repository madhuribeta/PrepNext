const fs = require('fs');

async function testModule4() {
  console.log('--- Registering Temp Student ---');
  let token = '';
  
  const regRes = await fetch('http://localhost:5000/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Test Student M4',
      email: 'student_m4@example.com',
      password: 'password123',
      role: 'student'
    })
  });
  
  if (regRes.status === 400) {
    const loginRes = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'student_m4@example.com', password: 'password123' })
    });
    const logData = await loginRes.json();
    token = logData.data.token;
  } else {
    const regData = await regRes.json();
    token = regData.data.token;
  }
  
  console.log('Student Token Received:', token ? 'Yes' : 'No');

  console.log('--- Fetching Subjects List ---');
  const subjRes = await fetch('http://localhost:5000/api/subjects', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const subjData = await subjRes.json();
  
  if (subjData.data && subjData.data.length > 0) {
    const subjectId = subjData.data[0]._id;
    console.log(`Picked Subject: ${subjData.data[0].name} (${subjectId})`);

    console.log('--- Fetching Question Bank API ---');
    const qbRes = await fetch(`http://localhost:5000/api/subjects/${subjectId}/question-bank`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const qbData = await qbRes.json();
    console.log(`Question Bank Status: ${qbRes.status}`);
    if (qbData.success) {
      console.log(`Returned Topics: ${qbData.data.topics.length}`);
      console.log(`Returned Questions: ${qbData.data.questions.length}`);
    } else {
      console.log(`Failed to fetch QB data:`, qbData);
    }
  } else {
    console.log('No subjects exist in DB. Please run a seeder or create one.');
  }
  
  console.log('Tests Done!');
}

testModule4().catch(console.error);
