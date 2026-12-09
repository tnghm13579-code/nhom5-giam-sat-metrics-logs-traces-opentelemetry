# otel-microservices-observability
Lê Thành Trung - Phạm Nhật Linh - Do an Dien toan dam may - Giam sat Microservices bang OpenTelemetry
# Giám sát toàn diện Metrics, Logs và Traces cho ứng dụng web nhiều dịch vụ bằng OpenTelemetry

Đồ án môn học **Điện toán đám mây** — Viện Công nghệ số, Trường Đại học Thủ Dầu Một (TDMU).

## Thành viên thực hiện (Nhóm 5 - Lớp D23CNTT05)
- **Lê Thành Trung** — MSSV: `2324802010147`
- **Phạm Nhật Linh** — MSSV: `2324802010274`
- **Giảng viên hướng dẫn:** ThS. Nguyễn Đình Thọ[cite: 11]

## Kiến trúc hệ thống
- **Ứng dụng vi dịch vụ giả lập (B1):** Node.js Express (`gateway-service` → `order-service` → `inventory-service`) tích hợp OpenTelemetry SDK (`@opentelemetry/sdk-node`)[cite: 11].
- **Hạ tầng triển khai:** Cụm Kubernetes cục bộ (`kind`) và Helm Chart[cite: 11].
- **Stack giám sát:** OpenTelemetry Collector (`contrib`), Grafana Tempo (Traces), Prometheus & Alertmanager (Metrics & `predict_linear`), Grafana Loki (Logs), Grafana UI[cite: 11].
- **Kiểm thử & Diễn tập sự cố:** `k6` Load Testing (M0 Baseline, M1 Head-based Sampling 10%, M2 Tail-based Sampling) và Chaos Engineering (`tc netem`)[cite: 11].

## Hướng dẫn triển khai nhanh (Quick Start)

1. **Khởi tạo cụm Kubernetes & Build ảnh ứng dụng:**
   ```bash
   kind create cluster --name otel-lab
   docker build -t app-b1:v1 ./app-b1
   kind load docker-image app-b1:v1 --name otel-lab
   ```

2. **Triển khai Stack giám sát bằng Helm:**
   ```bash
   kubectl create namespace monitoring
   helm install kube-prometheus-stack prometheus-community/kube-prometheus-stack -n monitoring
   helm install loki grafana/loki -n monitoring --set loki.auth_enabled=false --set deploymentMode=SingleBinary
   helm install tempo grafana/tempo -n monitoring
   helm install otel-collector open-telemetry/opentelemetry-collector -n monitoring -f otel-values.yaml
   ```

3. **Triển khai ứng dụng B1 và chạy kiểm thử tải k6:**
   ```bash
   kubectl apply -f k8s-b1.yaml
   kubectl apply -f k6-job.yaml
   ```

4. **Mở giao diện Grafana UI:**
   ```bash
   kubectl port-forward svc/kube-prometheus-stack-grafana -n monitoring 8081:80
   ```
   Truy cập trình duyệt tại `http://localhost:8081`.
