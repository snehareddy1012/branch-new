const AWS = require('aws-sdk');
const { v4: uuidv4 } = require('uuid');

// Configure AWS
AWS.config.update({
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    region: process.env.AWS_REGION
});

const s3 = new AWS.S3();

const uploadAudio = async (file) => {
    const fileExtension = file.name.split('.').pop();
    const fileName = `${uuidv4()}.${fileExtension}`;

    const params = {
        Bucket: process.env.AWS_BUCKET_NAME,
        Key: `interviews/audio/${fileName}`,
        Body: file.data,
        ContentType: file.mimetype,
        ACL: 'private'
    };

    try {
        const result = await s3.upload(params).promise();
        return result.Location;
    } catch (error) {
        console.error('Error uploading to S3:', error);
        throw new Error('Error uploading file');
    }
};

module.exports = {
    uploadAudio
};