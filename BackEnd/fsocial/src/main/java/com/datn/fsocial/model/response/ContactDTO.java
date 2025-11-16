package com.datn.fsocial.model.response;

import java.util.Date;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Builder
@AllArgsConstructor
@NoArgsConstructor
@Data
public class ContactDTO {
	private Long id;
	private Long telephone;
	private String nickname;
	private String name;
	private String photo;
	private String status;
	private Long idCon;
	private Long idCus;
	private Long idPg;
	private String type;
	private Date time;
}

