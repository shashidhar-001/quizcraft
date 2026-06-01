package com.shashidhar.quizcraft.util;

import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;

import java.util.Base64;

public class Test {
    public static void main(String[] args) {
        System.out.println(Base64.getEncoder()
                .encodeToString(Keys.secretKeyFor(SignatureAlgorithm.HS256)
                        .getEncoded()));
    }
}
