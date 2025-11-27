// Quick MongoDB Connection Test
// Run: node test-mongodb-connection.js

const { MongoClient } = require('mongodb');

const connectionStrings = [
  'mongodb://admin:password1234@localhost:27017/?authSource=admin',
  'mongodb://admin:password1234@localhost:27017/JaiMataDi?authSource=admin',
  'mongodb://localhost:27017/',
  'mongodb://admin:password1234@localhost:27017/',
];

async function testConnection(uri, name) {
  console.log(`\n🔍 Testing: ${name}`);
  console.log(`   URI: ${uri.replace(/:[^:@]+@/, ':****@')}`);
  
  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 5000,
  });

  try {
    await client.connect();
    console.log('   ✅ Connected successfully!');
    
    const db = client.db('JaiMataDi');
    const collections = await db.listCollections().toArray();
    console.log(`   📁 Collections: ${collections.length}`);
    collections.forEach(c => console.log(`      - ${c.name}`));
    
    await client.close();
    return true;
  } catch (error) {
    console.log(`   ❌ Failed: ${error.message}`);
    return false;
  }
}

async function runTests() {
  console.log('🧪 Testing MongoDB Connection Strings...\n');
  
  const results = await Promise.all([
    testConnection(connectionStrings[0], 'With authSource=admin'),
    testConnection(connectionStrings[1], 'With authSource and database'),
    testConnection(connectionStrings[2], 'No authentication'),
    testConnection(connectionStrings[3], 'Original (no authSource)'),
  ]);

  console.log('\n📊 Results Summary:');
  const working = results.filter(r => r).length;
  console.log(`   ${working} out of ${results.length} connection strings worked`);
  
  if (working > 0) {
    console.log('\n✅ Use the working connection string in your .env.local file!');
  } else {
    console.log('\n⚠️  None worked. Check:');
    console.log('   1. MongoDB is running');
    console.log('   2. Port 27017 is accessible');
    console.log('   3. Credentials are correct');
  }
}

runTests().catch(console.error);

