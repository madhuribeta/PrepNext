const fs = require('fs');

async function testAdmin() {
  console.log('--- Registering Admin ---');
  let adminToken = '';
  
  const regRes = await fetch('http://localhost:5000/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'System Admin',
      email: 'admin@examprephub.com',
      password: 'adminpassword',
      role: 'admin' // Create as admin
    })
  });
  
  if (regRes.status === 400) {
    const loginRes = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@examprephub.com', password: 'adminpassword' })
    });
    const logData = await loginRes.json();
    adminToken = logData.data.token;
  } else {
    const regData = await regRes.json();
    adminToken = regData.data.token;
  }
  
  console.log('Admin Token Received:', adminToken ? 'Yes' : 'No');

  console.log('--- Creating Subject (Admin Only) ---');
  const subRes = await fetch('http://localhost:5000/api/admin/subjects', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${adminToken}`
    },
    body: JSON.stringify({
      name: 'Test Subject ' + Date.now(),
      code: 'TS101-' + Date.now().toString().slice(-4),
      description: 'Used for Automated Admin Backend Validation'
    })
  });
  const subData = await subRes.json();
  console.log('Subject Creation Status:', subRes.status);
  
  if (!subData.success || !subData.data) {
    console.log('Error creating subject.', subData);
    return;
  }
  
  const subjectId = subData.data._id;
  
  console.log('--- Creating Topic (Admin Only) ---');
  const topRes = await fetch('http://localhost:5000/api/admin/topics', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${adminToken}`
    },
    body: JSON.stringify({
      name: 'Mock Test Topic ' + Date.now(),
      subject: subjectId,
      description: 'Temporary Test Topic'
    })
  });
  const topData = await topRes.json();
  console.log('Topic Creation Status:', topRes.status);
  
  const topicId = topData.data._id;

  console.log('--- Fetching Stats (Admin Only) ---');
  const statsRes = await fetch('http://localhost:5000/api/admin/stats', {
    headers: { 'Authorization': `Bearer ${adminToken}` }
  });
  const statsData = await statsRes.json();
  console.log('Admin Stats:', statsData.data);
  
  console.log('--- Checking File Upload (FormData) ---');
  fs.writeFileSync('dummy_note.pdf', 'dummy content purely for testing');
  
  const form = new FormData();
  form.append('subject', subjectId);
  form.append('topic', topicId);
  form.append('title', 'Admin Test PDF');
  form.append('type', 'note');
  form.append('file', new Blob([fs.readFileSync('dummy_note.pdf')], { type: 'application/pdf' }), 'dummy_note.pdf');
  
  const uploadRes = await fetch('http://localhost:5000/api/admin/resources', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${adminToken}`
    },
    body: form
  });
  const uploadData = await uploadRes.json();
  console.log('Upload Result Status:', uploadRes.status);
  console.log('Upload Saved Url:', uploadData.data?.fileUrl);
  
  console.log('Tests Done!');
  fs.unlinkSync('dummy_note.pdf');
}

testAdmin().catch(console.error);
