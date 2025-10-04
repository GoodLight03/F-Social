package com.datn.fsocial.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationListener;
import org.springframework.context.event.ContextRefreshedEvent;
import org.springframework.stereotype.Component;

import com.datn.fsocial.entity.Account;
import com.datn.fsocial.entity.Page;
import com.datn.fsocial.service.AcountService;
import com.datn.fsocial.service.PageService;

@Component
public class DataSeeder implements ApplicationListener<ContextRefreshedEvent> {

	@Autowired
	private AcountService userService;

	@Autowired
	private PageService pageService;

	@Override
	public void onApplicationEvent(ContextRefreshedEvent arg0) {

		// Admin account
		if (!userService.getUserByUsername("Admin").isPresent()) {
			Account user = new Account();
			user.setUsername("Admin");
			user.setRole("ROLE_SCHOOL");
			Account save = userService.createuser(user);

			Page page = new Page();

			page.setType("FORM");
			page.setName("Blog");

			pageService.createPage(save.getId(), page);
		}

	}

}
