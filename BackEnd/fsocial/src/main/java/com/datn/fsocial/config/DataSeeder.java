package com.datn.fsocial.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationListener;
import org.springframework.context.event.ContextRefreshedEvent;
import org.springframework.stereotype.Component;

import com.datn.fsocial.entity.Acount;
import com.datn.fsocial.service.AcountService;

@Component
public class DataSeeder implements ApplicationListener<ContextRefreshedEvent> {

	@Autowired
	private AcountService userService;

	@Override
	public void onApplicationEvent(ContextRefreshedEvent arg0) {

		// Admin account
		if (!userService.getUserByUsername("Admin").isPresent()) {
			Acount user = new Acount();
			user.setUsername("Admin");
			user.setRole("ROLE_SCHOOL");
			userService.createuser(user);

		}

	}

}
