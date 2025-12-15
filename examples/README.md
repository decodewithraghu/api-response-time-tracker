# Examples

This folder contains working examples demonstrating the API Response Time Tracker in action.

## 📁 Files

### 1. **nested-services-example.js** ⭐ NEW
**Real-world BFF with chained service calls**

Demonstrates Service A → B → C orchestration:
- **Order Service (A)** calls **Product Service (B)**  
- **Product Service (B)** calls **Pricing Service (C)**
- Full call chain tracking with parent-child relationships
- Clean response format showing timing hierarchy

**Run:**
```bash
npm run example:nested
curl http://localhost:3000/api/orders/12345
```

**Response Format:**
```json
{
  "success": true,
  "data": { ... },
  "_timing": {
    "total_bff_ms": 450,
    "total_service_ms": 450,
    "bff_processing_ms": 0,
    "services": {
      "order-service": {
        "duration_ms": 200,
        "called": ["product-service"],
        "parent": null,
        "status": "success"
      },
      "product-service": {
        "duration_ms": 150,
        "called": ["pricing-service"],
        "parent": "order-service",
        "status": "success"
      },
      "pricing-service": {
        "duration_ms": 100,
        "called": [],
        "parent": "product-service",
        "status": "success"
      }
    },
    "call_chain": ["bff", "order-service", "product-service", "pricing-service"]
  }
}
```

---

### 2. **example.js**
**Basic BFF example with mock services**

Simple demonstration of:
- Basic middleware setup
- Parallel service calls
- Response time tracking

**Run:**
```bash
npm run example
curl http://localhost:3000/api/user/123/dashboard
```

---

### 3. **USAGE_EXAMPLES.js**
**Code snippets and patterns**

Contains 10+ copy-paste examples:
- Basic setup
- Parallel calls
- Error handling
- Custom logging
- Factory patterns
- Performance monitoring

**View:**
```bash
cat examples/USAGE_EXAMPLES.js
```

---

### 4. **services/** (Folder)
**Sample microservice clients**

- **bff-app.js** - Complete BFF application
- **UserService.js** - User service HTTP client
- **OrderService.js** - Order service HTTP client
- **PaymentService.js** - Payment service HTTP client

**Run BFF:**
```bash
npm start
curl http://localhost:3000/api/user/123
```

---

## 🚀 Quick Start

**1. Install dependencies:**
```bash
npm install
```

**2. Run the nested service example (recommended):**
```bash
npm run example:nested
```

**3. In another terminal, make a request:**
```bash
curl http://localhost:3000/api/orders/12345
```

**4. Check the response - you'll see:**
- Total BFF time
- Each service's duration
- Parent-child relationships
- Call execution order

---

## Key Features Demonstrated

### ✅ Nested Service Tracking
Service A → B → C chains are fully tracked with parent-child relationships.

### ✅ Clean Response Format
```json
{
  "total_bff_ms": 450,
  "services": {
    "service_a": {
      "duration_ms": 200,
      "called": ["service_b"]
    }
  },
  "call_chain": ["bff", "service_a", "service_b"]
}
```

### ✅ Generic REST API Client
`RestApiService` provides reusable HTTP client for any service.

### ✅ Real-World Patterns
Examples show actual BFF orchestration patterns used in production.

---

## 📖 Learn More

- [Quick Start Guide](../docs/QUICK_START.md)
- [Design Patterns](../docs/DESIGN_PATTERNS.md)
- [Full Documentation](../docs/README.md)
