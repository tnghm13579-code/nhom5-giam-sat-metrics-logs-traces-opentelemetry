# Giám sát toàn diện Metrics, Logs và Traces cho ứng dụng web nhiều dịch vụ bằng OpenTelemetry

Đồ án môn học **Điện toán đám mây** — Viện Công nghệ số, Trường Đại học Thủ Dầu Một (TDMU).

## Thành viên thực hiện (Nhóm 5 - Lớp VCNS.CQ.T101 / D23CNTT05)
- **Lê Thành Trung** — MSSV: `2324802010147`
- **Phạm Nhật Linh** — MSSV: `2324802010274`
- **Giảng viên hướng dẫn:** ThS. Nguyễn Đình Thọ

## Kiến trúc hệ thống
- **Ứng dụng vi dịch vụ giả lập (B1):** Node.js Express (`gateway-service` → `order-service` → `inventory-service` trong `app-b1/`) tích hợp OpenTelemetry SDK (`@opentelemetry/sdk-node`, `tracing.js`, `index.js`).
- **Hạ tầng triển khai:** Cụm Kubernetes cục bộ (`kind`) và manifest/values (`k8s-b1.yaml`, `otel-values.yaml`).
- **Stack giám sát & cảnh báo:** OpenTelemetry Collector (`contrib`, cổng OTLP `4317` gRPC / `4318` HTTP), Grafana Tempo (Traces), Prometheus & Alertmanager (Metrics & cảnh báo trong `alert-rules.yaml`), Grafana Loki (Logs), Grafana UI (`grafana-dashboard.json`).
- **Kiểm thử tải, tự động hóa & diễn tập sự cố:** `k6` Load Testing (`load-test.js`, `k6-job.yaml`, script chạy lặp xuất CSV `run-k6-csv.bat`), GitHub Actions CI (`.github/workflows/ci.yml`), kê khai sử dụng AI (`AI_USE.md`) và Chaos Engineering (`tc netem`).

## Cấu trúc thư mục chính
- `app-b1/`: Mã nguồn dịch vụ Node.js, cấu hình tracing (`tracing.js`) và `Dockerfile`.
- `k8s-b1.yaml`: Manifest triển khai ứng dụng trên Kubernetes.
- `otel-values.yaml`: Cấu hình Helm cho OpenTelemetry Collector — **hiện đang ở trạng thái cấu hình của kịch bản M2**.
- `helm-values-rev2-M0.yaml`, `helm-values-rev3-M1.yaml`, `helm-values-rev4-M2.yaml`: Cấu hình thực tế xuất từ từng Helm revision tương ứng với các mốc thực nghiệm **M0** (`rev.2`), **M1** (`rev.3`) và **M2** (`rev.4`).
- `alert-rules.yaml`: Quy tắc cảnh báo Prometheus/Alertmanager.
- `grafana-dashboard.json`: Cấu hình dashboard giám sát trên Grafana.
- `load-test.js`, `k6-job.yaml`, `run-k6-csv.bat`: Kịch bản kiểm thử tải `k6` (`20 VU`, `duration: 1m`, `sleep(0.1)`, hỗ trợ biến môi trường `TARGET_URL` mặc định `http://localhost:3000`), Job chạy trên cluster và script chạy lặp xuất dữ liệu CSV.
- `k6-results-M0/`, `k6-results-M1/`, `k6-results-M2/`: Dữ liệu kết quả đo `k6` (mỗi kịch bản gồm 3 lượt chạy `ket-qua-lan-1.csv`, `ket-qua-lan-2.csv`, `ket-qua-lan-3.csv`).
- `.github/workflows/ci.yml`: Workflow kiểm tra cú pháp YAML/JSON và build thử Docker image `app-b1`.
- `AI_USE.md`: Tài liệu kê khai việc sử dụng AI trong đồ án.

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
   Chạy lặp `k6` trên máy cục bộ và xuất kết quả CSV vào thư mục `k6-results-M*`:
   ```cmd
   run-k6-csv.bat
   ```

4. **Chuyển đổi cấu hình lấy mẫu (M0 / M1 Head-based / M2 Tail-based) & chạy lại tải:**
   ```bash
   helm upgrade otel-collector open-telemetry/opentelemetry-collector -n monitoring -f helm-values-rev3-M1.yaml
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