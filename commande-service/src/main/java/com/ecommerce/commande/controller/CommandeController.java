package com.ecommerce.commande.controller;

import com.ecommerce.commande.model.CartItem;
import com.ecommerce.commande.model.Order;
import com.ecommerce.commande.model.ProductDto;
import com.ecommerce.commande.service.CartService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class CommandeController {

    private final CartService cartService;
    private final RestTemplate restTemplate;

    @Value("${catalogue.base-url:http://localhost:4001/api}")
    private String catalogueBaseUrl;

    public CommandeController(CartService cartService, RestTemplate restTemplate) {
        this.cartService = cartService;
        this.restTemplate = restTemplate;
    }

    @GetMapping("/health")
    public ResponseEntity<?> health() {
        return ResponseEntity.ok().body("{\"status\": \"ok\", \"service\": \"commande-service\"}");
    }

    @GetMapping("/cart")
    public ResponseEntity<?> getCart() {
        Map<String, Integer> cart = cartService.getCart();
        List<CartItem> detailedItems = cart.entrySet().stream().map(entry -> {
            String productId = entry.getKey();
            Integer quantity = entry.getValue();
            ProductDto product = fetchProductById(productId);
            return new CartItem(productId, quantity, product);
        }).collect(Collectors.toList());

        return ResponseEntity.ok(Map.of("items", detailedItems));
    }

    @PostMapping("/cart/items")
    public ResponseEntity<?> addToCart(@RequestBody Map<String, Object> payload) {
        String productId = (String) payload.get("productId");
        Integer quantity = (Integer) payload.getOrDefault("quantity", 1);

        if (productId == null) {
            return ResponseEntity.badRequest().body("{\"error\": \"productId est requis\"}");
        }
        if (quantity <= 0) {
            return ResponseEntity.badRequest().body("{\"error\": \"quantity doit être positive\"}");
        }

        try {
            ProductDto product = fetchProductById(productId);
            if (product.getStock() < quantity) {
                return ResponseEntity.status(400).body("{\"error\": \"Stock insuffisant pour ce produit\"}");
            }

            int totalQuantity = cartService.upsertCartItem(productId, quantity);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(Map.of("productId", productId, "quantity", totalQuantity));
        } catch (HttpClientErrorException.NotFound e) {
            return ResponseEntity.status(404).body("{\"error\": \"Produit introuvable\"}");
        }
    }

    @DeleteMapping("/cart/items/{productId}")
    public ResponseEntity<?> removeFromCart(@PathVariable String productId) {
        if (!cartService.getCart().containsKey(productId)) {
            return ResponseEntity.status(404).body("{\"error\": \"Article introuvable dans le panier\"}");
        }
        cartService.removeCartItem(productId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/orders")
    public ResponseEntity<?> createOrder() {
        Map<String, Integer> cart = cartService.getCart();
        if (cart.isEmpty()) {
            return ResponseEntity.badRequest().body("{\"error\": \"Le panier est vide\"}");
        }

        try {
            List<Order.OrderItem> orderItems = cart.entrySet().stream().map(entry -> {
                ProductDto product = fetchProductById(entry.getKey());
                if (product.getStock() < entry.getValue()) {
                    throw new RuntimeException("Stock insuffisant pour " + product.getName());
                }
                return new Order.OrderItem(product.getId(), entry.getValue(), product.getPrice(), product.getName());
            }).collect(Collectors.toList());

            Order order = cartService.createOrder(orderItems);
            cartService.clearCart();
            return ResponseEntity.status(HttpStatus.CREATED).body(order);

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("{\"error\": \"" + e.getMessage() + "\"}");
        }
    }

    @GetMapping("/orders/{orderId}")
    public ResponseEntity<?> getOrder(@PathVariable String orderId) {
        Order order = cartService.getOrder(orderId);
        if (order == null) {
            return ResponseEntity.status(404).body("{\"error\": \"Commande introuvable\"}");
        }
        return ResponseEntity.ok(order);
    }

    private ProductDto fetchProductById(String productId) {
        return restTemplate.getForObject(catalogueBaseUrl + "/products/" + productId, ProductDto.class);
    }
}
