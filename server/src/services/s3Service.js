const AWS = require('aws-sdk');

AWS.config.update({
    region: 'us-east-1'
});

const s3 = new AWS.S3();

// Use a fixed bucket name
const BUCKET_NAME = 'korean-coach-audio-files-permanent';

// Check if bucket exists, create if it doesn't
async function ensureBucketExists() {
    try {
        await s3.headBucket({ Bucket: BUCKET_NAME }).promise();
        console.log(`✅ Using existing bucket: ${BUCKET_NAME}`);
        return BUCKET_NAME;
    } catch (error) {
        if (error.statusCode === 404) {
            // Bucket doesn't exist, create it
            console.log(`📁 Creating new bucket: ${BUCKET_NAME}`);
            await s3.createBucket({ Bucket: BUCKET_NAME }).promise();
            console.log(`✅ Bucket created: ${BUCKET_NAME}`);
            return BUCKET_NAME;
        }
        throw error;
    }
}

// Updated test function
async function testS3Connection() {
    try {
        const bucketName = await ensureBucketExists();
        
        // Upload test file
        await s3.putObject({
            Bucket: bucketName,
            Key: `test-${Date.now()}.txt`, // Only the file name is unique
            Body: 'Hello from Korean Coach!',
            ContentType: 'text/plain'
        }).promise();
        
        console.log('✅ Test file uploaded successfully');
        return bucketName;
        
    } catch (error) {
        console.error('❌ S3 Error:', error.message);
        throw error;
    }
}

// Upload audio file function (uses same bucket)
async function uploadAudioFile(audioData, fileName) {
    try {
        const bucketName = await ensureBucketExists();
        const key = `uploads/${Date.now()}-${fileName}`;
        
        const result = await s3.putObject({
            Bucket: bucketName,
            Key: key,
            Body: audioData,
            ContentType: 'audio/wav'
        }).promise();
        
        return {
            bucket: bucketName,
            key: key,
            s3Uri: `s3://${bucketName}/${key}`
        };
    } catch (error) {
        console.error('Audio upload error:', error);
        throw error;
    }
}

module.exports = {
    testS3Connection,
    uploadAudioFile,
    BUCKET_NAME
};