if (process.env.OTEL_ENABLED === 'true') {
  const { NodeSDK } = require('@opentelemetry/sdk-node');
  const { getNodeAutoInstrumentations } = require('@opentelemetry/auto-instrumentations-node');
  const { OTLPTraceExporter } = require('@opentelemetry/exporter-trace-otlp-grpc');
  const { OTLPMetricExporter } = require('@opentelemetry/exporter-metrics-otlp-grpc');
  const { PeriodicExportingMetricReader } = require('@opentelemetry/sdk-metrics');

  const otelUrl = 'http://otel-collector-opentelemetry-collector.monitoring.svc.cluster.local:4317';
  const sdk = new NodeSDK({
    serviceName: process.env.SERVICE_NAME || 'b1-service',
    traceExporter: new OTLPTraceExporter({ url: otelUrl }),
    metricReader: new PeriodicExportingMetricReader({
      exporter: new OTLPMetricExporter({ url: otelUrl }),
      exportIntervalMillis: 5000,
    }),
    instrumentations: [getNodeAutoInstrumentations()],
  });
  sdk.start();
  console.log('OpenTelemetry SDK started for', process.env.SERVICE_NAME);
}
