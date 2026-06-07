# Build stage
FROM golang:1.22-alpine AS builder
WORKDIR /app
RUN apk add --no-cache git
COPY go.mod go.sum ./
RUN go mod download
COPY . .

# Gateway binary
FROM builder AS gateway-builder
RUN CGO_ENABLED=0 GOOS=linux go build -o /gateway ./cmd/gateway

# Runtime image — gateway
FROM alpine:3.19 AS gateway
RUN apk add --no-cache ca-certificates tzdata
COPY --from=gateway-builder /gateway /gateway
EXPOSE 8080
ENTRYPOINT ["/gateway"]
