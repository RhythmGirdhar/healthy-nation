targetScope = 'subscription'

@description('Azure region for the learning resource group and Free Static Web App.')
param location string
var tags = { environment: 'learning', project: 'healthy-nation' }

resource learningGroup 'Microsoft.Resources/resourceGroups@2024-03-01' = {
  name: 'rg-healthy-nation-learning'
  location: location
  tags: tags
}

module hosting 'br/public:avm/res/web/static-site:0.9.6' = {
  name: 'healthy-nation-learning-hosting'
  scope: learningGroup
  params: {
    name: 'swa-healthy-nation-learning'
    sku: 'Free'
    location: location
    enableTelemetry: false
    publicNetworkAccess: 'Enabled'
    tags: tags
  }
}

output hostname string = hosting.outputs.defaultHostname
