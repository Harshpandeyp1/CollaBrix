package com.example.collabrix.backend.Security;


import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;

@Service
public class JwtService {

    @Value("${jwt.secret}")
    private String secretKey;

    @Value("${jwt.expiration}")
    private long jwtExpiration;

    public String generateToken(String email){
        return Jwts.builder()
                .subject(email)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis()+jwtExpiration))
                .signWith(getSigningKey())
                .compact();
    }
    //extract emmail from tokens
    public String extractEmail(String token){
        return extractAllClaims(token).getSubject();
    }
    //chek if token is valid
    public boolean isTokenValid(String token,String email){
        return extractEmail(token).equals(email)&&!isTokenExpired(token);
    }
    // Check if Token Expired
    private boolean isTokenExpired(String token) {
        return extractAllClaims(token)
                .getExpiration()
                .before(new Date());
    }

    // Read All Claims
    private Claims extractAllClaims(String token) {

        return Jwts
                .parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    private SecretKey getSigningKey() {
        return Keys.hmacShaKeyFor(secretKey.getBytes());
    }
    // True if the token was issued BEFORE the given moment.
    // We truncate the moment to whole seconds, because "iat" is stored in whole seconds
    // (see the explanation above).
    public boolean wasIssuedBefore(String token, Instant moment) {

        Date issuedAt = extractAllClaims(token).getIssuedAt();

        // A token with no issue time can't be proven newer than the change, so reject it.
        if (issuedAt == null) {
            return true;
        }

        return issuedAt.toInstant().isBefore(moment.truncatedTo(ChronoUnit.SECONDS));
    }
}
