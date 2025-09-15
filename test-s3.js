// test-s3.js
const { testS3Connection } = require('./server/src/services/s3Service');

async function testAWS() {
    console.log('Testing AWS S3 connection...');
    
    try {
        const bucketName = await testS3Connection();
        console.log(`🎉 AWS setup working! Bucket: ${bucketName}`);
    } catch (error) {
        console.error('❌ AWS setup failed:', error.message);
        
        // Common error fixes
        if (error.code === 'CredentialsError') {
            console.log('💡 Fix: Run "aws configure" again');
        } else if (error.code === 'NetworkingError') {
            console.log('💡 Fix: Check your internet connection');
        }
    }
}

testAWS();