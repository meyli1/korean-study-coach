const AWS = require('aws-sdk');

const transcribe = new AWS.TranscribeService({
    region: 'us-east-1'
});

async function transcribeKoreanAudio(s3Uri, jobName = null) {
    const transcriptionJobName = jobName || `korean-job-${Date.now()}`;
    
    const params = {
        TranscriptionJobName: transcriptionJobName,
        LanguageCode: 'ko-KR', // Korean language
        MediaFormat: 'wav',
        Media: {
            MediaFileUri: s3Uri
        }
    };

    try {
        console.log('🎤 Starting Korean transcription job:', transcriptionJobName);
        
        // Start transcription
        const result = await transcribe.startTranscriptionJob(params).promise();
        console.log('✅ Transcription job started');
        
        // Wait for completion
        const completedJob = await waitForTranscription(transcriptionJobName);
        return completedJob;
        
    } catch (error) {
        console.error('❌ Transcription error:', error.message);
        throw error;
    }
}

async function waitForTranscription(jobName) {
    console.log('⏳ Waiting for transcription to complete...');
    
    while (true) {
        const statusResult = await transcribe.getTranscriptionJob({
            TranscriptionJobName: jobName
        }).promise();
        
        const job = statusResult.TranscriptionJob;
        const status = job.TranscriptionJobStatus;
        
        console.log(`📝 Status: ${status}`);
        
        if (status === 'COMPLETED') {
            console.log('✅ Transcription completed!');
            
            // Get the transcript text
            const transcriptUri = job.Transcript.TranscriptFileUri;
            const transcript = await fetchTranscriptText(transcriptUri);
            
            return {
                jobName: jobName,
                status: status,
                transcriptText: transcript,
                transcriptUri: transcriptUri
            };
            
        } else if (status === 'FAILED') {
            const failureReason = job.FailureReason || 'Unknown error';
            throw new Error(`Transcription failed: ${failureReason}`);
        }
        
        // Wait 5 seconds before checking again
        await new Promise(resolve => setTimeout(resolve, 5000));
    }
}

async function fetchTranscriptText(transcriptUri) {
    try {
        const axios = require('axios');
        const response = await axios.get(transcriptUri);
        
        // Extract just the transcript text
        const results = response.data.results;
        if (results && results.transcripts && results.transcripts[0]) {
            return results.transcripts[0].transcript;
        }
        
        return 'No transcript available';
    } catch (error) {
        console.error('Error fetching transcript:', error.message);
        return 'Error retrieving transcript';
    }
}

module.exports = {
    transcribeKoreanAudio
};