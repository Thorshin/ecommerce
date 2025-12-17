package com.ecommerce.catalogue.controller;

import com.ecommerce.catalogue.model.Product;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*") // Allow all for simplicity as per original, though Gateway handles CORS mostly.
public class ProductController {

    private final List<Product> products = new CopyOnWriteArrayList<>();

    public ProductController() {
        // Initialize with data from original dataStore.js
        products.add(new Product("prd-1001", "Ordinateur Portable Pro 14", "Ultrabook 14 pouces avec 16 Go de RAM et SSD 1 To", "informatique", 1899.0, 8));
        products.add(new Product("prd-1002", "Casque Audio Sans Fil Silence+", "Réduction de bruit active et autonomie 30h", "audio", 249.9, 25));
        products.add(new Product("prd-1003", "Montre Connectée Pulse 3", "Montre connectée avec suivi avancé de la santé", "wearable", 329.0, 15));
    }

    @GetMapping("/health")
    public ResponseEntity<?> health() {
        return ResponseEntity.ok().body("{\"status\": \"ok\", \"service\": \"catalogue-service\"}");
    }

    @GetMapping("/products")
    public List<Product> listProducts() {
        return products;
    }

    @GetMapping("/products/{id}")
    public ResponseEntity<Product> getProduct(@PathVariable String id) {
        return products.stream()
                .filter(p -> p.getId().equals(id))
                .findFirst()
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/products")
    public ResponseEntity<?> addProduct(@RequestBody Product payload) {
        if (payload.getName() == null || payload.getPrice() == null) {
            return ResponseEntity.badRequest().body("{\"error\": \"name et price sont requis\"}");
        }
        Product product = new Product(
                "prd-" + UUID.randomUUID().toString().split("-")[0],
                payload.getName(),
                payload.getDescription(),
                payload.getCategory(),
                payload.getPrice(),
                payload.getStock() != null ? payload.getStock() : 0
        );
        products.add(product);
        return ResponseEntity.status(HttpStatus.CREATED).body(product);
    }

    @PutMapping("/products/{id}")
    public ResponseEntity<Product> updateProduct(@PathVariable String id, @RequestBody Product patch) {
        Optional<Product> existingOpt = products.stream().filter(p -> p.getId().equals(id)).findFirst();
        if (existingOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        Product existing = existingOpt.get();
        if (patch.getName() != null) existing.setName(patch.getName());
        if (patch.getDescription() != null) existing.setDescription(patch.getDescription());
        if (patch.getCategory() != null) existing.setCategory(patch.getCategory());
        if (patch.getPrice() != null) existing.setPrice(patch.getPrice());
        if (patch.getStock() != null) existing.setStock(patch.getStock());
        
        return ResponseEntity.ok(existing);
    }

    @DeleteMapping("/products/{id}")
    public ResponseEntity<?> removeProduct(@PathVariable String id) {
        boolean removed = products.removeIf(p -> p.getId().equals(id));
        if (!removed) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.noContent().build();
    }
}
