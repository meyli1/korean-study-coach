// test-transcribe.js
const { testS3Connection } = require('./server/src/services/s3Service');
const { transcribeKoreanAudio } = require('./server/src/services/transcribeService');

async function testTranscribeFlow() {
    console.log('🧪 Testing Korean Transcribe Service...');
    
    try {
        // Step 1: Create bucket (we know this works)
        console.log('\n📁 Step 1: Setting up S3...');
        const bucketName = await testS3Connection();
        
        // Step 2: For now, we'll test with a placeholder
        // (Later you'll upload real Korean audio)
        console.log('\n🎤 Step 2: Testing Transcribe setup...');
        console.log('ℹ️  Transcribe service is ready for Korean audio files');
        console.log('ℹ️  Upload a Korean .wav file to test actual transcription');
        
        // Test the service exists
        const AWS = require('aws-sdk');
        const transcribe = new AWS.TranscribeService({ region: 'us-east-1' });
        
        // List existing jobs (should work if permissions are correct)
        const jobs = await transcribe.listTranscriptionJobs({ MaxResults: 1 }).promise();
        console.log('✅ Transcribe service accessible');
        console.log(`📋 Found ${jobs.TranscriptionJobSummaries.length} existing jobs`);
        
        console.log('\n🎉 Transcribe service setup complete!');
        console.log('💡 Next: Upload Korean audio file to test transcription');
        
    } catch (error) {
        console.error('❌ Transcribe test failed:', error.message);
        
        if (error.code === 'AccessDenied') {
            console.log('💡 Fix: Add Transcribe permissions to your AWS user');
        }
    }
}

testTranscribeFlow();