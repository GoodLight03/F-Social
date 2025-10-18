package com.datn.fsocial;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;


@SpringBootApplication
@EnableAsync
public class FsocialApplication {

	public static void main(String[] args) {
		SpringApplication.run(FsocialApplication.class, args);
	}

}
