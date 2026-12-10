\# Kê khai sử dụng AI - Nhóm 05



\- \*\*Công cụ sử dụng:\*\* Trợ lý AI hỗ trợ lên kịch bản kiểm thử tải/CI, soạn thảo tài liệu và rà soát hướng dẫn sử dụng.

\- \*\*Phạm vi áp dụng:\*\* Script chạy lặp `k6` xuất CSV (`run-k6-csv.bat`), workflow GitHub Actions CI (`.github/workflows/ci.yml`), tài liệu `AI\_USE.md` và cập nhật `README.md`.

\- \*\*Kiểm chứng và chịu trách nhiệm:\*\* Thành viên nhóm kiểm tra trực tiếp từng tệp trên môi trường thực tế (`app-b1`, `k8s-b1.yaml`, `k6-job.yaml`, `otel-values.yaml`, `alert-rules.yaml`, `grafana-dashboard.json`, `load-test.js`) trước khi tạo Pull Request và gộp vào `main`.

