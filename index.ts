import * as pulumi from "@pulumi/pulumi";
import * as aws from "@pulumi/aws-native";
import * as awsClassic from "@pulumi/aws";

const awsConfig = new pulumi.Config("aws-native");
const region = awsConfig.require("region");

// Get AWS account ID from the current caller identity
const accountId = pulumi.output(aws.getAccountId({})).accountId;

const tableName = "simplechat_connections";

// DynamoDB Table
const table = new aws.dynamodb.Table("chat-app-api-table", {
    tableName: tableName,
    attributeDefinitions: [{
        attributeName: "connectionId",
        attributeType: "S",
    }],
    keySchema: [{
        attributeName: "connectionId",
        keyType: "HASH",
    }],
    provisionedThroughput: {
        readCapacityUnits: 5,
        writeCapacityUnits: 5,
    },
});

// IAM Role for Connect Lambda
const connectLambdaRole = new aws.iam.Role("connect-lambda-ServiceRole", {
    roleName: "chat-app-connectlambdaServiceRole04DCF570-VMkoVtibwhMo",
    assumeRolePolicyDocument: {
        Version: "2012-10-17",
        Statement: [{
            Effect: "Allow",
            Principal: {
                Service: "lambda.amazonaws.com",
            },
            Action: "sts:AssumeRole",
        }],
    },
    managedPolicyArns: [
        "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole",
    ],
});

// IAM Policy for Connect Lambda to access DynamoDB
const connectLambdaPolicy = new aws.iam.RolePolicy("connect-lambda-ServiceRoleDefaultPolicy", {
    policyName: "connectlambdaServiceRoleDefaultPolicy53E94D8B",
    roleName: "chat-app-connectlambdaServiceRole04DCF570-VMkoVtibwhMo",
    policyDocument: pulumi.all([table.arn]).apply(([tableArn]) => ({
        Version: "2012-10-17",
        Statement: [{
            Effect: "Allow",
            Action: [
                "dynamodb:BatchGetItem",
                "dynamodb:GetRecords",
                "dynamodb:GetShardIterator",
                "dynamodb:Query",
                "dynamodb:GetItem",
                "dynamodb:Scan",
                "dynamodb:ConditionCheckItem",
                "dynamodb:BatchWriteItem",
                "dynamodb:PutItem",
                "dynamodb:UpdateItem",
                "dynamodb:DeleteItem",
                "dynamodb:DescribeTable",
            ],
            Resource: [
                tableArn,
                `${tableArn}/index/*`,
            ],
        }],
    })),
}, { import: "chat-app-connectlambdaServiceRole04DCF570-VMkoVtibwhMo|connectlambdaServiceRoleDefaultPolicy53E94D8B" });

// Connect Lambda Function
const connectFunc = new aws.lambda.Function("connect-lambda", {
    code: {
        zipFile: "placeholder", // Will be replaced during import
    },
    handler: "onconnectLambda.handler",
    runtime: "nodejs22.x",
    role: connectLambdaRole.arn,
    timeout: 300,
    memorySize: 256,
    environment: {
        variables: {
            TABLE_NAME: tableName,
        },
    },
}, { dependsOn: [connectLambdaPolicy] });

// IAM Role for Disconnect Lambda
const disconnectLambdaRole = new aws.iam.Role("disconnect-lambda-ServiceRole", {
    roleName: "chat-app-disconnectlambdaServiceRole2779F08C-25V6GnTP7GFK",
    assumeRolePolicyDocument: {
        Version: "2012-10-17",
        Statement: [{
            Effect: "Allow",
            Principal: {
                Service: "lambda.amazonaws.com",
            },
            Action: "sts:AssumeRole",
        }],
    },
    managedPolicyArns: [
        "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole",
    ],
});

// IAM Policy for Disconnect Lambda to access DynamoDB
const disconnectLambdaPolicy = new aws.iam.RolePolicy("disconnect-lambda-ServiceRoleDefaultPolicy", {
    policyName: "disconnectlambdaServiceRoleDefaultPolicy03D2B807",
    roleName: "chat-app-disconnectlambdaServiceRole2779F08C-25V6GnTP7GFK",
    policyDocument: pulumi.all([table.arn]).apply(([tableArn]) => ({
        Version: "2012-10-17",
        Statement: [{
            Effect: "Allow",
            Action: [
                "dynamodb:BatchGetItem",
                "dynamodb:GetRecords",
                "dynamodb:GetShardIterator",
                "dynamodb:Query",
                "dynamodb:GetItem",
                "dynamodb:Scan",
                "dynamodb:ConditionCheckItem",
                "dynamodb:BatchWriteItem",
                "dynamodb:PutItem",
                "dynamodb:UpdateItem",
                "dynamodb:DeleteItem",
                "dynamodb:DescribeTable",
            ],
            Resource: [
                tableArn,
                `${tableArn}/index/*`,
            ],
        }],
    })),
}, { import: "chat-app-disconnectlambdaServiceRole2779F08C-25V6GnTP7GFK|disconnectlambdaServiceRoleDefaultPolicy03D2B807" });

// Disconnect Lambda Function
const disconnectFunc = new aws.lambda.Function("disconnect-lambda", {
    code: {
        zipFile: "placeholder", // Will be replaced during import
    },
    handler: "ondisconnectLambda.handler",
    runtime: "nodejs22.x",
    role: disconnectLambdaRole.arn,
    timeout: 300,
    memorySize: 256,
    environment: {
        variables: {
            TABLE_NAME: tableName,
        },
    },
}, { dependsOn: [disconnectLambdaPolicy] });

// IAM Role for Message Lambda
const messageLambdaRole = new aws.iam.Role("message-lambda-ServiceRole", {
    roleName: "chat-app-messagelambdaServiceRole544EC18A-sH1Y8ao6yKmI",
    assumeRolePolicyDocument: {
        Version: "2012-10-17",
        Statement: [{
            Effect: "Allow",
            Principal: {
                Service: "lambda.amazonaws.com",
            },
            Action: "sts:AssumeRole",
        }],
    },
    managedPolicyArns: [
        "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole",
    ],
});

// IAM Policy for Message Lambda to access DynamoDB and API Gateway
const messageLambdaPolicy = new aws.iam.RolePolicy("message-lambda-ServiceRoleDefaultPolicy", {
    policyName: "messagelambdaServiceRoleDefaultPolicy76F57A7D",
    roleName: "chat-app-messagelambdaServiceRole544EC18A-sH1Y8ao6yKmI",
    policyDocument: pulumi.all([table.arn, accountId, region]).apply(([tableArn, acctId, reg]) => ({
        Version: "2012-10-17",
        Statement: [
            {
                Effect: "Allow",
                Action: [
                    "dynamodb:BatchGetItem",
                    "dynamodb:GetRecords",
                    "dynamodb:GetShardIterator",
                    "dynamodb:Query",
                    "dynamodb:GetItem",
                    "dynamodb:Scan",
                    "dynamodb:ConditionCheckItem",
                    "dynamodb:BatchWriteItem",
                    "dynamodb:PutItem",
                    "dynamodb:UpdateItem",
                    "dynamodb:DeleteItem",
                    "dynamodb:DescribeTable",
                ],
                Resource: [
                    tableArn,
                    `${tableArn}/index/*`,
                ],
            },
            {
                Effect: "Allow",
                Action: ["execute-api:ManageConnections"],
                Resource: `arn:aws:execute-api:${reg}:${acctId}:*/*`,
            },
        ],
    })),
}, { import: "chat-app-messagelambdaServiceRole544EC18A-sH1Y8ao6yKmI|messagelambdaServiceRoleDefaultPolicy76F57A7D" });

// Message Lambda Function
const messageFunc = new aws.lambda.Function("message-lambda", {
    code: {
        zipFile: "placeholder", // Will be replaced during import
    },
    handler: "sendmessageLambda.handler",
    runtime: "nodejs22.x",
    role: messageLambdaRole.arn,
    timeout: 300,
    memorySize: 256,
    environment: {
        variables: {
            TABLE_NAME: tableName,
        },
    },
}, { dependsOn: [messageLambdaPolicy] });

// WebSocket API
const api = new aws.apigatewayv2.Api("chat-app-api", {
    name: "ChatAppApi",
    protocolType: "WEBSOCKET",
    routeSelectionExpression: "$request.body.action",
});

// IAM Role for API Gateway to invoke Lambda functions
const apiGatewayRole = new aws.iam.Role("chat-app-api-iam-role", {
    roleName: "chat-app-chatappapiiamrole2977C2A3-53hWCpiV43Fr",
    assumeRolePolicyDocument: {
        Version: "2012-10-17",
        Statement: [{
            Effect: "Allow",
            Principal: {
                Service: "apigateway.amazonaws.com",
            },
            Action: "sts:AssumeRole",
        }],
    },
});

// IAM Policy for API Gateway to invoke Lambda functions
const apiGatewayPolicy = new aws.iam.RolePolicy("chat-app-api-iam-roleDefaultPolicy", {
    policyName: "chatappapiiamroleDefaultPolicy6238E5A8",
    roleName: "chat-app-chatappapiiamrole2977C2A3-53hWCpiV43Fr",
    policyDocument: pulumi.all([connectFunc.arn, disconnectFunc.arn, messageFunc.arn]).apply(
        ([connectArn, disconnectArn, messageArn]) => ({
            Version: "2012-10-17",
            Statement: [{
                Effect: "Allow",
                Action: ["lambda:InvokeFunction"],
                Resource: [connectArn, disconnectArn, messageArn],
            }],
        })
    ),
}, { import: "chat-app-chatappapiiamrole2977C2A3-53hWCpiV43Fr|chatappapiiamroleDefaultPolicy6238E5A8" });

// Lambda Integrations
const connectIntegration = new aws.apigatewayv2.Integration("connect-lambda-integration", {
    apiId: api.apiId,
    integrationType: "AWS_PROXY",
    integrationUri: pulumi.interpolate`arn:aws:apigateway:${region}:lambda:path/2015-03-31/functions/${connectFunc.arn}/invocations`,
    credentialsArn: apiGatewayRole.arn,
}, { dependsOn: [apiGatewayPolicy], import: "qhs9xhc" });

const disconnectIntegration = new aws.apigatewayv2.Integration("disconnect-lambda-integration", {
    apiId: api.apiId,
    integrationType: "AWS_PROXY",
    integrationUri: pulumi.interpolate`arn:aws:apigateway:${region}:lambda:path/2015-03-31/functions/${disconnectFunc.arn}/invocations`,
    credentialsArn: apiGatewayRole.arn,
}, { dependsOn: [apiGatewayPolicy], import: "l7ez8gh" });

const messageIntegration = new aws.apigatewayv2.Integration("message-lambda-integration", {
    apiId: api.apiId,
    integrationType: "AWS_PROXY",
    integrationUri: pulumi.interpolate`arn:aws:apigateway:${region}:lambda:path/2015-03-31/functions/${messageFunc.arn}/invocations`,
    credentialsArn: apiGatewayRole.arn,
}, { dependsOn: [apiGatewayPolicy], import: "y7q2zqk" });

// Routes
const connectRoute = new aws.apigatewayv2.Route("connect-route", {
    apiId: api.apiId,
    routeKey: "$connect",
    authorizationType: "NONE",
    target: pulumi.interpolate`integrations/${connectIntegration.integrationId}`,
}, { import: "vbb4vr7" });

const disconnectRoute = new aws.apigatewayv2.Route("disconnect-route", {
    apiId: api.apiId,
    routeKey: "$disconnect",
    authorizationType: "NONE",
    target: pulumi.interpolate`integrations/${disconnectIntegration.integrationId}`,
}, { import: "bh55160" });

const messageRoute = new aws.apigatewayv2.Route("message-route", {
    apiId: api.apiId,
    routeKey: "sendmessage",
    authorizationType: "NONE",
    target: pulumi.interpolate`integrations/${messageIntegration.integrationId}`,
}, { import: "4gzhslh" });

// Deployment
const deployment = new aws.apigatewayv2.Deployment("chat-app-api-deployment", {
    apiId: api.apiId,
}, { dependsOn: [connectRoute, disconnectRoute, messageRoute], import: "8zkn9w" });

// Stage - Using AWS Classic provider as AWS Native doesn't support Stage yet
const stage = new awsClassic.apigatewayv2.Stage("chat-app-api-stage", {
    apiId: api.apiId,
    name: "dev",
    autoDeploy: true,
    deploymentId: deployment.deploymentId,
});

// Outputs
export const tableNameOutput = table.tableName;
export const awsRegion = region;
export const awsAccountId = accountId;
export const connectFunctionArn = connectFunc.arn;
export const disconnectFunctionArn = disconnectFunc.arn;
export const messageFunctionArn = messageFunc.arn;
export const websocketApiId = api.apiId;
export const websocketApiEndpoint = api.apiEndpoint;
export const websocketStageName = stage.name;

// WebSocket API Endpoint - equivalent to CloudFormation output "websocket-api-endpoint"
export const websocketApiEndpointUrl = pulumi.interpolate`${api.apiEndpoint}/dev`;
