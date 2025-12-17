package com.ecommerce.search.controller;

import com.ecommerce.search.model.ProductDto;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class SearchController {

    private final RestTemplate restTemplate;

    @Value("${catalogue.base-url:http://localhost:4001/api}")
    private String catalogueBaseUrl;

    public SearchController(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    @GetMapping("/health")
    public ResponseEntity<?> health() {
        return ResponseEntity.ok().body("{\"status\": \"ok\", \"service\": \"search-service\"}");
    }

    @GetMapping("/search")
    public ResponseEntity<?> search(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Double priceMin,
            @RequestParam(required = false) Double priceMax,
            @RequestParam(required = false) String inStock) {
        // Fetch all products from catalogue
        ResponseEntity<List<ProductDto>> response = restTemplate.exchange(
                catalogueBaseUrl + "/products",
                HttpMethod.GET,
                null,
                new ParameterizedTypeReference<List<ProductDto>>() {
                });

        List<ProductDto> products = response.getBody();
        if (products == null) {
            products = Collections.emptyList();
        }

        List<ProductDto> filtered = products.stream().filter(product -> {
            boolean matches = true;

            if (q != null && !q.isEmpty()) {
                String query = q.toLowerCase();
                boolean nameMatch = product.getName() != null && product.getName().toLowerCase().contains(query);
                boolean descMatch = product.getDescription() != null
                        && product.getDescription().toLowerCase().contains(query);
                matches = matches && (nameMatch || descMatch);
            }

            if (category != null && !category.isEmpty()) {
                matches = matches && category.equals(product.getCategory());
            }

            if (priceMin != null) {
                matches = matches && (product.getPrice() != null && product.getPrice() >= priceMin);
            }

            if (priceMax != null) {
                matches = matches && (product.getPrice() != null && product.getPrice() <= priceMax);
            }

            if (inStock != null && !inStock.isEmpty()) {
                boolean mustBeInStock = List.of("true", "1", "oui").contains(inStock.toLowerCase());
                if (mustBeInStock) {
                    matches = matches && (product.getStock() != null && product.getStock() > 0);
                }
            }

            return matches;
        }).collect(Collectors.toList());

        Map<String, Object> result = new HashMap<>();
        result.put("total", filtered.size());
        result.put("items", filtered);

        return ResponseEntity.ok(result);
    }
}
