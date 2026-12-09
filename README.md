
Lê Thành Trung - Phạm Nhật Linh - Do an Dien toan dam may - Giam sat Microservices bang OpenTelemetry
# Giám sát toàn diện Metrics, Logs và Traces cho ứng dụng web nhiều dịch vụ bằng OpenTelemetry

Đồ án môn học **Điện toán đám mây** — Viện Công nghệ số, Trường Đại học Thủ Dầu Một (TDMU).

## Thành viên thực hiện (Nhóm 5 - Lớp D23CNTT05)
- **Lê Thành Trung** — MSSV: `2324802010147`
- **Phạm Nhật Linh** — MSSV: `2324802010274`
- **Giảng viên hướng dẫn:** ThS. Nguyễn Đình Thọ

## Kiến trúc hệ thống
- **Ứng dụng vi dịch vụ giả lập (B1):** Node.js Express (`gateway-service` → `order-service` → `inventory-service`) tích hợp OpenTelemetry SDK (`@opentelemetry/sdk-node`, `tracing.js`, `index.js`).
- **Hạ tầng triển khai:** Cụm Kubernetes cục bộ (`kind`) và Helm Chart (`k8s-b1.yaml`, `otel-values.yaml`).
- **Stack giám sát:** OpenTelemetry Collector (`contrib`, cổng OTLP `4317` gRPC / `4318` HTTP), Grafana Tempo (Traces), Prometheus & Alertmanager (Metrics & `predict_linear`), Grafana Loki (Logs), Grafana UI.
- **Kiểm thử & Diễn tập sự cố:** `k6` Load Testing (`load-test.js`, `k6-job.yaml`) qua các kịch bản **M0 Baseline**, **M1 Head-based Sampling (10%)**, **M2 Tail-based Sampling** (`loi-5xx` `ERROR` và `do-tre-cao` `1000` ms) và Chaos Engineering (`tc netem`).

## Hướng dẫn triển khai & chạy kịch bản (Quick Start)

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

4. **Chuyển đổi cấu hình lấy mẫu (M1 Head-based / M2 Tail-based) & chạy lại tải:**
   ```bash
   # Sau khi cập nhật cấu hình sampler/processors trong otel-values.yaml:
   helm upgrade otel-collector open-telemetry/opentelemetry-collector -n monitoring -f otel-values.yaml
   kubectl delete job -l job-name=k6-load-test --ignore-not-found
   kubectl apply -f k6-job.yaml
   ```

5. **Diễn tập độ trễ mạng với Chaos Engineering (`tc netem`):**
   ```bash
   ORDER_POD=$(kubectl get pod -l app=order -o jsonpath="{.items[0].metadata.name}")
   kubectl exec "$ORDER_POD" -- tc qdisc add dev eth0 root netem delay 1200ms
   # Gỡ độ trễ sau khi đo xong:
   kubectl exec "$ORDER_POD" -- tc qdisc del dev eth0 root
   ```

6. **Mở giao diện Grafana UI:**
   ```bash
   kubectl port-forward svc/kube-prometheus-stack-grafana -n monitoring 8081:80
   ```
   Truy cập trình duyệt tại `http://localhost:8081`.

4. **Mở giao diện Grafana UI:**
   ```bash
   kubectl port-forward svc/kube-prometheus-stack-grafana -n monitoring 8081:80
   ```
   Truy cập trình duyệt tại `http://localhost:8081`.
